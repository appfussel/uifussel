<script lang="ts">
  import type { Snippet } from "svelte";
  import { ConsoleIcon } from "../lib/icons";
  import { shell } from "../lib/shell.svelte";
  import Console, { type ConsoleLine } from "./Console.svelte";
  import Icon from "./Icon.svelte";
  import Split from "./Split.svelte";
  import TitleBar from "./TitleBar.svelte";

  /**
   * The frame of an app window: title bar, the row of tabs, the page, the console and the status bar.
   * The console opens from the status bar and sits above it, below the page.
   */
  let {
    title,
    logo,
    actions,
    tabs,
    children,
    status,
    consoleLines,
    onClearConsole,
    consoleTitle = "Console",
    maximized = $bindable(false),
  }: {
    title: string;
    logo?: string;
    /** Buttons in the title bar, before the window controls. */
    actions?: Snippet;
    /** The tab row, usually a WindowTabs. */
    tabs?: Snippet;
    children: Snippet;
    /** More items in the status bar, after the console button. */
    status?: Snippet;
    consoleLines: ConsoleLine[];
    onClearConsole: () => void;
    /** The console button's tooltip, with its shortcut. */
    consoleTitle?: string;
    maximized?: boolean;
  } = $props();

  /** Drops the window's own edge and round corners while it fills the screen. */
  $effect(() => void document.documentElement.classList.toggle("maximized", maximized));
  $effect(() => void document.documentElement.classList.toggle("bar-labels", shell.barLabels));
</script>

<div class="app-window">
  <TitleBar {title} {logo} {actions} bind:maximized />
  {#if tabs}<div class="tab-row">{@render tabs()}</div>{/if}
  <div class="app-body">
    {#if shell.console}
      <Split id="console" dir="column" initial={220} min={80} sizeSecond>
        {#snippet first()}<div class="app-pages">{@render children()}</div>{/snippet}
        {#snippet second()}<Console lines={consoleLines} onClear={onClearConsole} onClose={() => (shell.console = false)} />{/snippet}
      </Split>
    {:else}
      <div class="app-pages">{@render children()}</div>
    {/if}
  </div>
  <footer class="status-bar">
    <button class="status-item" class:active={shell.console} title={consoleTitle} onclick={() => (shell.console = !shell.console)}>
      <Icon of={ConsoleIcon} size={14} />
      Console
    </button>
    {#if status}{@render status()}{/if}
  </footer>
</div>
