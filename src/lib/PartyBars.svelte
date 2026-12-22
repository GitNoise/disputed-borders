<script lang="ts">
  import LabelBar from "./LabelBar.svelte"
  import { PARTIES } from "./parties"
  import { scaleWidth } from "./scale"
  import { DISPUTE, MONO, QUIET } from "./theme"

  type Props = { x: number; y: number; width: number }

  let { x, y, width }: Props = $props()

  const NAME = 52
  const rows = Object.entries(PARTIES).map(([state, areas]) => ({ state, count: areas.length }))
  const bar = $derived(scaleWidth(rows.map((d) => d.count), width - NAME - 24))
</script>

<LabelBar {x} {y} {width} label="MOST AREAS" note="held or claimed" />
{#each rows as d, i (d.state)}
  {@const top = y + 27 + i * 13.6}
  <text {x} y={top + 9.2} fill={QUIET} font-size="11" font-weight="700">{d.state}</text>
  <rect x={x + NAME} y={top + 2.5} width={bar(d.count)} height="5.5" fill={DISPUTE} />
  <text x={x + NAME + bar(d.count) + 5} y={top + 9.2} fill={QUIET} font-family={MONO} font-size="10.5">{d.count}</text>
{/each}
