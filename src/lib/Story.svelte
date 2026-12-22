<script lang="ts">
  import { DISPUTE, INK, PAPER } from "./theme"

  type Props = { x: number; y: number; title: string; lines: string[] }

  let { x, y, title, lines }: Props = $props()

  const LINE = 13.5
  const height = $derived(16 + lines.length * LINE)
</script>

<!-- A short story found in the data. Its globe draws the line from the end
     of the pink bar to a ring around the story's pin. -->
<rect x={x - 4} y={y - 4} width="2.5" height={height + 6} fill={DISPUTE} />
<g stroke={PAPER} stroke-width="3" stroke-linejoin="round" paint-order="stroke">
  <text x={x + 4} y={y + 9} fill={INK} font-weight="700" font-size="11" letter-spacing="0.3">{title}</text>
  {#each lines as line, i (i)}
    <text x={x + 4} y={y + 24 + i * LINE} fill={INK} font-size="10.5">{line}</text>
  {/each}
</g>
