<script lang="ts">
  import { RIVALS } from "./sipri"
  import { DISPUTE, FIGURE, MILITARY, MONO, POSTER, QUIET } from "./theme"

  type Props = { x: number; y: number; width: number; height: number; areas: Record<string, number> }

  let { x, y, width, height, areas }: Props = $props()

  const HEAD = 206
  const BAR = 24
  // Space between segments, kept out of the scale so heights stay true.
  const SPLIT = 3
  // Shade shows the rise in 2025: from the palest tint at 0% to full blue
  // at the largest rise.
  const MOST = 20
  const PALE = [223, 230, 244]
  const FULL = [47, 95, 179]
  const shade = (rise: number) => {
    const t = Math.min(rise / MOST, 1)
    return `rgb(${PALE.map((c, i) => Math.round(c + (FULL[i] - c) * t)).join(",")})`
  }
  // Each label block is centred on its band, then pushed apart so blocks
  // keep a gap, staying inside the column.
  const LABEL = 34
  const LABEL_GAP = 7
  const sum = RIVALS.reduce((s, d) => s + d.billions, 0)
  const bands = $derived.by(() => {
    const scale = (height - HEAD - SPLIT * (RIVALS.length - 1)) / sum
    let top = y + HEAD
    return RIVALS.map((d) => {
      const band = { ...d, top, h: d.billions * scale, fill: shade(d.rise) }
      top += band.h + SPLIT
      return band
    })
  })
  const labelTops = $derived.by(() => {
    const tops = bands.map((b) => b.top + b.h / 2 - LABEL / 2 + 8)
    for (let i = 1; i < tops.length; i++) tops[i] = Math.max(tops[i], tops[i - 1] + LABEL + LABEL_GAP)
    const last = y + height - LABEL + 8
    tops[tops.length - 1] = Math.min(tops[tops.length - 1], last)
    for (let i = tops.length - 2; i >= 0; i--) tops[i] = Math.min(tops[i], tops[i + 1] - LABEL - LABEL_GAP)
    return tops
  })
</script>

<!-- Military spending of five states that dispute territory with each other as one column: height is
     spending, shade is how fast it rose in 2025. -->
<defs>
  <linearGradient id="rise-key">
    <stop offset="0" stop-color={shade(0)} />
    <stop offset="1" stop-color={shade(MOST)} />
  </linearGradient>
</defs>
<rect {x} {y} {width} height="3" fill={MILITARY} />
<text {x} y={y + 45} fill={FIGURE} font-family={POSTER} font-size="34">{"$"}{sum}bn</text>
<text {x} y={y + 64} fill={QUIET} font-size="11.5">military spending</text>
<text {x} y={y + 78} fill={QUIET} font-size="11.5">in 2025 by five states</text>
<text {x} y={y + 92} fill={QUIET} font-size="11.5">that dispute territory</text>
<text {x} y={y + 106} fill={QUIET} font-size="11.5">with each other</text>
<text {x} y={y + 124} fill={QUIET} font-size="10.5">Darker: faster rise.</text>
<rect {x} y={y + 129} {width} height="7" fill="url(#rise-key)" />
<text {x} y={y + 146} fill={QUIET} font-family={MONO} font-size="9.5">0%</text>
<text x={x + width} y={y + 146} fill={QUIET} font-family={MONO} font-size="9.5" text-anchor="end">+{MOST}%</text>
<text {x} y={y + 165} fill={DISPUTE} font-weight="700" font-size="10.5">In {areas[RIVALS[0].state]} of the 99:<tspan fill={QUIET} font-weight="400">&#160;how</tspan></text>
<text {x} y={y + 178} fill={QUIET} font-size="10.5">many disputed areas it</text>
<text {x} y={y + 191} fill={QUIET} font-size="10.5">holds or claims</text>
<!-- A thin column with each band's labels beside it, centred on the band:
     state, then spending and rise, then its disputed areas. -->
{#each bands as band, i (band.state)}
  {@const top = labelTops[i]}
  <rect {x} y={band.top} width={BAR} height={band.h} fill={band.fill} />
  <text x={x + BAR + 7} y={top + 4} fill={QUIET} font-weight="700" font-size="11">{band.state[0] + band.state.slice(1).toLowerCase()}</text>
  <text x={x + BAR + 7} y={top + 16} fill={QUIET} font-size="10.5">{"$"}{band.billions}bn, +{band.rise}%</text>
  <text x={x + BAR + 7} y={top + 28} fill={DISPUTE} font-weight="700" font-size="10.5">In {areas[band.state]} of the 99</text>
{/each}
