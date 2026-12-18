<script lang="ts" module>
  export type ConsoleLine = { id: number; time: number; kind: string; text: string };
</script>

<script lang="ts">
  /** The log of what the app ran and what came back, in the panel above the status bar. */
  let { lines, onClear, onClose }: { lines: ConsoleLine[]; onClear: () => void; onClose: () => void } = $props();
  let end: HTMLDivElement;

  $effect(() => {
    void lines.length;
    end.scrollIntoView({ block: "end" });
  });
</script>

<section class="pane console">
  <header class="panel-header">
    <span>Console</span>
    <span class="spacer"></span>
    <button class="small" onclick={onClear}>Clear</button>
    <button class="icon" onclick={onClose} aria-label="Close console">×</button>
  </header>
  <div class="console-lines">
    {#each lines as l (l.id)}
      <div class="console-line {l.kind}">
        <span class="console-time">{new Date(l.time).toLocaleTimeString()}</span>
        <span>{l.kind === "action" ? `▶ ${l.text}` : l.text}</span>
      </div>
    {/each}
    <div bind:this={end}></div>
  </div>
</section>
