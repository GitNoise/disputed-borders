<script lang="ts">
  import Kind from "./Kind.svelte"
  import { DISPUTE, INK, LABEL, MONO, QUIET } from "./theme"

  import type { Entry, View } from "./geo"

  type Props = { x: number; y: number; width: number; views: View[]; lineHeight: number; leads: Record<string, string> }

  let { x, y, width, views, lineHeight, leads }: Props = $props()

  type Row = { row: number; view?: View; lead?: string; entry?: Entry }
  const rows = $derived.by(() => {
    const out: Row[] = []
    let row = 0
    for (const view of views) {
      if (row) row += 0.5
      out.push({ row: row++, view })
      if (leads[view.name]) out.push({ row: row++, lead: leads[view.name] })
      for (const entry of view.entries) out.push({ row: row++, entry })
    }
    return out
  })
</script>

<!-- The numbered areas of the globes beside it, one continent after another. -->
<g font-size="9.2">
  {#each rows as { row, view, lead, entry } (row)}
    {@const base = y + 11.5 + row * lineHeight}
    {#if view}
      <rect {x} y={base - 11.5} {width} height="15.5" fill={LABEL} />
      <text x={x + 5} y={base} fill={QUIET} font-family={MONO} font-weight="700" font-size="10.5">{view.name.toUpperCase()}</text>
    {:else if lead}
      <text x={x + 5} y={base} fill={INK} font-weight="600" font-size="9.2">{lead}</text>
    {:else if entry}
      <text x={x + 14} y={base} fill={DISPUTE} font-weight="500" text-anchor="end">{entry.number}</text>
      <text x={x + 20} y={base} fill={QUIET}>{entry.label}{entry.feature.properties.resolved ? "*" : ""}</text>
      <Kind right={x + width - 3} y={base} {...entry.feature.properties} />
    {/if}
  {/each}
</g>
