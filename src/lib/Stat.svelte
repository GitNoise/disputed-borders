<script lang="ts">
  import { DISPUTE, FIGURE, MILITARY, MONO, PAPER, POSTER, QUIET, SANS } from "./theme"

  type Pins = { label: string; numbers: number[] }
  type Props = {
    x: number
    y: number
    value: string
    text: string[]
    width: number
    size: number
    about?: "military" | "disputes"
    pins?: Pins[]
  }

  let { x, y, value, text, width, size, about = "military", pins = [] }: Props = $props()

  const R = 5.6
  const pinsTop = $derived(y + 30 + size * 0.87 + text.length * 14)
</script>

<!-- A rule, a figure and a few short lines, coloured by what it counts.
     Below, the pins of the disputed areas the figure belongs to. -->
<rect {x} {y} {width} height="3" fill={about === "military" ? MILITARY : DISPUTE} />
<text {x} y={y + 12 + size * 0.87} fill={about === "military" ? FIGURE : DISPUTE} font-family={POSTER} font-size={size}>{value}</text>
{#each text as line, i (i)}
  <text {x} y={y + 30 + size * 0.87 + i * 14} fill={QUIET} font-size="11.5">{line}</text>
{/each}
{#each pins as group, g (group.label)}
  {@const py = pinsTop + 2 + g * 16}
  {@const lx = x + group.label.length * 5.4 + 4}
  <text {x} y={py + 3} fill={QUIET} font-family={MONO} font-size="8.5">{group.label}</text>
  {#each group.numbers as n, i (n)}
    <circle cx={lx + R + i * (R * 2 + 1.5)} cy={py} r={R} fill={DISPUTE} />
    <text x={lx + R + i * (R * 2 + 1.5)} y={py + 2.5} fill={PAPER} font-family={SANS} font-weight="700" font-size="7" text-anchor="middle">{n}</text>
  {/each}
{/each}
