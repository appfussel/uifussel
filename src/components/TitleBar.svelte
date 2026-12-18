<script lang="ts">
  import type { Snippet } from "svelte";
  import WindowControls from "./WindowControls.svelte";

  /**
   * The window's own title bar, in place of the system frame: logo and name, the app's buttons and the window controls.
   * Everything but the buttons drags the window, however many tabs are open below.
   */
  let {
    title,
    logo,
    actions,
    maximized = $bindable(false),
  }: { title: string; logo?: string; actions?: Snippet; maximized?: boolean } = $props();
</script>

<header class="title-bar" data-tauri-drag-region="deep">
  <span class="title-bar-app">
    {#if logo}<img class="title-bar-logo" src={logo} alt="" draggable="false" />{/if}
    {title}
  </span>
  <span class="spacer"></span>
  {#if actions}<span class="title-bar-actions">{@render actions()}</span>{/if}
  <WindowControls bind:maximized />
</header>
