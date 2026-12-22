<script lang="ts">
  import { INK, LABEL, MONO } from "./theme"

  type Props = { x: number; y: number; width: number; label: string; note?: string; fill?: string }

  let { x, y, width, label, note = "", fill = LABEL }: Props = $props()
</script>

<rect {x} {y} {width} height="20" {fill} />
<text x={x + 7} y={y + 14.5} fill={INK} font-family={MONO} font-weight="700" font-size="12">{label}</text>
{#if note}
  <text x={x + width - 7} y={y + 14.5} fill={INK} font-family={MONO} font-size="11.5" text-anchor="end">{note}</text>
{/if}
