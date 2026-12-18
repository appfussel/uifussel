<script lang="ts" generics="T">
  import { flushSync, type Snippet } from "svelte";
  import { CloseIcon, PlusIcon } from "../lib/icons";
  import Icon from "./Icon.svelte";

  /**
   * The open projects as tabs, shaped like a browser's. Tabs drag to another place, middle click closes one,
   * right click asks the app for its menu. Tabs shown as icon only stay in front of the others.
   */
  let {
    tabs,
    active,
    key,
    label,
    detail,
    tooltip,
    color,
    iconOnly,
    icon,
    onSelect,
    onClose,
    onMove,
    onMenu,
    onAdd,
    ariaLabel = "Open projects",
    addTitle = "New Tab",
    closeTitle = "Close Tab",
  }: {
    tabs: readonly T[];
    /** The shown tab; none while a page like the settings covers them all. */
    active: T | null;
    key: (tab: T) => string | number;
    label: (tab: T) => string;
    /** Smaller text after the name, like the checked out branch. */
    detail?: (tab: T) => string | undefined;
    tooltip?: (tab: T) => string;
    /** The project's own color, as a tint in the tab. */
    color?: (tab: T) => string | undefined;
    iconOnly?: (tab: T) => boolean;
    icon: Snippet<[T]>;
    onSelect: (tab: T) => void;
    onClose: (tab: T) => void;
    /** Puts `tab` at index `to` of the list. */
    onMove: (tab: T, to: number) => void;
    onMenu?: (e: MouseEvent, tab: T) => void;
    onAdd: () => void;
    ariaLabel?: string;
    addTitle?: string;
    closeTitle?: string;
  } = $props();

  const small = (tab: T) => iconOnly?.(tab) ?? false;

  /** A tab only starts moving once the pointer went this far, so a click stays a click. */
  const DRAG_START_PX = 5;
  let drag: { tab: T; el: HTMLElement; startX: number; grab: number; moved: boolean } | null = null;
  let dragged = $state<T | null>(null);
  let row: HTMLElement;

  function down(e: PointerEvent, tab: T) {
    if (e.button !== 0) return;
    const el = e.currentTarget as HTMLElement;
    drag = { tab, el, startX: e.clientX, grab: e.clientX - el.getBoundingClientRect().left, moved: false };
    // On the window, not captured by the tab: the list moves the tab's element while it is dragged, which ends a capture.
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  function move(e: PointerEvent) {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientX - drag.startX) < DRAG_START_PX) return;
    drag.moved = true;
    dragged = drag.tab;
    const { el, tab, grab } = drag;
    const left = e.clientX - grab;
    const right = left + el.offsetWidth;
    const from = tabs.indexOf(tab);
    const items = [...row.querySelectorAll<HTMLElement>(":scope > .window-tab")];
    // Past the middle of a neighbour of the same kind, the tab takes its place.
    let to = from;
    for (let i = from + 1; i < tabs.length && small(tabs[i]) === small(tab); i++) {
      const r = items[i].getBoundingClientRect();
      if (right > r.left + r.width / 2) to = i;
      else break;
    }
    for (let i = from - 1; to === from && i >= 0 && small(tabs[i]) === small(tab); i--) {
      const r = items[i].getBoundingClientRect();
      if (left < r.left + r.width / 2) to = i;
      else break;
    }
    if (to !== from) flushSync(() => onMove(tab, to));
    // The tab follows the pointer, from where it sits in the list now.
    const natural = row.getBoundingClientRect().left - row.scrollLeft + el.offsetLeft;
    el.style.transform = `translateX(${left - natural}px)`;
  }

  function up() {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    if (!drag) return;
    drag.el.style.transform = "";
    drag = null;
    dragged = null;
  }

  // A wheel over the tabs scrolls them sideways once they do not fit.
  const wheel = (e: WheelEvent) => {
    if (e.deltaY === 0 || row.scrollWidth <= row.clientWidth) return;
    e.preventDefault();
    row.scrollLeft += e.deltaY;
  };
</script>

<!-- Nothing in the tabs drags natively (text, images): dragging moves the tab itself. -->
<nav class="window-tabs" aria-label={ariaLabel} data-tauri-drag-region="deep" bind:this={row} onwheel={wheel} ondragstart={(e) => e.preventDefault()}>
  {#each tabs as tab (key(tab))}
    {@const tint = color?.(tab)}
    {@const only = small(tab)}
    <div
      class="window-tab"
      class:active={tab === active}
      class:icon-only={only}
      class:tinted={!!tint}
      class:dragging={tab === dragged}
      style:--project-color={tint || null}
      role="tab"
      tabindex="-1"
      aria-selected={tab === active}
      title={only ? label(tab) : tooltip?.(tab)}
      onpointerdown={(e) => down(e, tab)}
      onmousedown={(e) => {
        // No text selection starts on a tab, so a drag moves the tab and not a selection.
        e.preventDefault();
        if (e.button === 0) onSelect(tab);
      }}
      onclick={() => tab !== active && onSelect(tab)}
      onauxclick={(e) => e.button === 1 && onClose(tab)}
      onkeydown={(e) => e.key === "Enter" && onSelect(tab)}
      oncontextmenu={(e) => onMenu?.(e, tab)}
    >
      <span class="window-tab-icon">{@render icon(tab)}</span>
      {#if !only}
        {@const more = detail?.(tab)}
        <span class="ellipsis window-tab-name">{label(tab)}</span>
        {#if more}<span class="ellipsis window-tab-detail">{more}</span>{/if}
        <button
          class="window-tab-close"
          title={closeTitle}
          onpointerdown={(e) => e.stopPropagation()}
          onmousedown={(e) => e.stopPropagation()}
          onclick={(e) => {
            e.stopPropagation();
            onClose(tab);
          }}
        >
          <Icon of={CloseIcon} />
        </button>
      {/if}
    </div>
  {/each}
  <button class="icon window-tab-add" title={addTitle} onclick={onAdd}><Icon of={PlusIcon} /></button>
</nav>
