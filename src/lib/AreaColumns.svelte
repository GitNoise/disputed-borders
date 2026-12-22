<script lang="ts">
  import LabelBar from "./LabelBar.svelte"
  import Kind from "./Kind.svelte"
  import { DISPUTE, INK, QUIET } from "./theme"

  import type { Entry } from "./geo"

  type Props = { x: number; y: number; width: number; name: string; entries: Entry[]; lineHeight: number; lead: string }

  let { x, y, width, name, entries, lineHeight, lead }: Props = $props()

  const depth = $derived(Math.ceil(entries.length / 2))
  const colW = $derived((width + 10) / 2)
</script>

<!-- Two columns of numbered areas under one bar, for one page. -->
<LabelBar {x} {y} {width} label={`${name}  ${entries[0].number}–${entries[entries.length - 1].number}`} />
<g font-size="9.2">
  <text x={x + 5} y={y + 36} fill={INK} font-weight="600" font-size="9.2">{lead}</text>
  {#each entries as entry, i (entry.number)}
    {@const px = x + Math.floor(i / depth) * colW}
    {@const py = y + 36 + (i % depth + 1) * lineHeight}
    <text x={px + 13} y={py} fill={DISPUTE} font-weight="500" text-anchor="end">{entry.number}</text>
    <text x={px + 18} y={py} fill={QUIET}>{entry.label}{entry.feature.properties.resolved ? "*" : ""}</text>
    <Kind right={px + colW - 10} y={py} {...entry.feature.properties} />
  {/each}
</g>
