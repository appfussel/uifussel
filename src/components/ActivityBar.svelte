<script lang="ts" module>
  import type { IconType } from "../lib/icons";

  /** One button of an icon bar; `badge` shows a count or mark at its corner, filled with `badgeColor` when given. */
  export type ActivityItem = {
    id: string;
    icon: IconType;
    label: string;
    title?: string;
    badge?: string | number;
    badgeColor?: string;
    badgeClass?: string;
    badgeTitle?: string;
  };
</script>

<script lang="ts">
  import { shell } from "../lib/shell.svelte";
  import Icon from "./Icon.svelte";

  /** A bar of icons at the left or right edge of the window, for the parts of the app; the name shows on hover. */
  let {
    items,
    bottom = [],
    active,
    side,
    onSelect,
    ariaLabel,
  }: { items: ActivityItem[]; bottom?: ActivityItem[]; active: string | null; side: "left" | "right"; onSelect: (id: string) => void; ariaLabel: string } = $props();
</script>

{#snippet button(item: ActivityItem)}
  <button
    class="activity-item"
    class:active={item.id === active}
    title={item.title ?? item.label}
    aria-label={shell.barLabels ? undefined : item.label}
    aria-pressed={item.id === active}
    onclick={() => onSelect(item.id)}
  >
    <span class="activity-icon">
      <Icon of={item.icon} size={18} />
      {#if item.badge !== undefined}
        <span class="activity-badge {item.badgeClass ?? ''}" class:colored={!!item.badgeColor} style:--badge-color={item.badgeColor} title={item.badgeTitle}>
          {item.badge}
        </span>
      {/if}
    </span>
    {#if shell.barLabels}<span class="activity-label">{item.label}</span>{/if}
  </button>
{/snippet}

<nav class="activity-bar activity-{side}" aria-label={ariaLabel}>
  {#each items as item (item.id)}{@render button(item)}{/each}
  <span class="spacer"></span>
  {#each bottom as item (item.id)}{@render button(item)}{/each}
</nav>
