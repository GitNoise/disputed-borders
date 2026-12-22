<script lang="ts">
  import { geoCentroid, geoPath } from "d3-geo"

  import Globe from "./Globe.svelte"
  import LabelBar from "./LabelBar.svelte"
  import { ENLARGED, collection, fullGlobe, inZone } from "./geo"
  import { INK, PAPER } from "./theme"

  import type { GeoPermissibleObjects } from "d3-geo"
  import type { View } from "./geo"

  type Props = {
    view: View
    world: GeoPermissibleObjects
    x: number
    y: number
    size: number
    gap: number
    callouts?: { area: string; ax: number; ay: number }[]
  }

  let { view, world, x, y, size, gap, callouts = [] }: Props = $props()

  const pinRadius = 6.4
  const projection = $derived(fullGlobe(view.features, size))

  // Each lens knows where its source area sits on the globe, so a ring
  // and a line can tie the two together.
  const lenses = $derived(
    ENLARGED.map((zone) => {
      const entries = view.entries.filter(inZone(zone))
      const areas = entries.map((e) => e.feature)
      const [sx, sy] = projection(geoCentroid(collection(areas))) ?? [0, 0]
      const [[x0, y0], [x1, y1]] = geoPath(projection).bounds(collection(areas))
      const ring = Math.hypot(x1 - x0, y1 - y0) / 2 + 6
      const cx = zone.at[0] * size
      const cy = zone.at[1] * size
      const radius = zone.span * size
      const angle = Math.atan2(cy - sy, cx - sx)
      return { entries, areas, sx, sy, ring, cx, cy, radius, cos: Math.cos(angle), sin: Math.sin(angle) }
    }),
  )
  const enlarged = $derived(new Set(lenses.flatMap((l) => l.entries)))
  const obstacles = $derived(
    lenses.flatMap((l) => [
      { x: l.sx, y: l.sy, r: l.ring },
      { x: l.cx, y: l.cy, r: l.radius + 3 },
    ]),
  )
</script>

<!-- The lead globe: areas inside a lens get their numbers there, and
     the pins here keep clear of the lenses and their rings. -->
<LabelBar {x} {y} width={size} label={view.name.toUpperCase()} note={`${view.entries.length} areas`} />
<g transform="translate({x},{y + gap})">
  <Globe
    {world}
    areas={view.features}
    numbered={view.entries.filter((e) => !enlarged.has(e))}
    {obstacles}
    {size}
    {pinRadius}
    callouts={callouts.map((c) => ({ ...c, ax: c.ax - x, ay: c.ay - y - gap }))}
  />
  {#each lenses as lens (lens.cx)}
    <circle cx={lens.sx} cy={lens.sy} r={lens.ring} fill="none" stroke={INK} stroke-width="1.3" />
    <line
      x1={lens.sx + lens.ring * lens.cos}
      y1={lens.sy + lens.ring * lens.sin}
      x2={lens.cx - lens.radius * lens.cos}
      y2={lens.cy - lens.radius * lens.sin}
      stroke={INK}
      stroke-width="1.3"
    />
    <Globe
      {world}
      areas={view.features}
      fit={lens.areas}
      numbered={lens.entries}
      size={lens.radius * 2}
      inset={lens.radius * 0.4}
      pinRadius={7}
      margin={5}
      x={lens.cx - lens.radius}
      y={lens.cy - lens.radius}
    />
    <circle cx={lens.cx} cy={lens.cy} r={lens.radius} fill="none" stroke={PAPER} stroke-width="5" />
    <circle cx={lens.cx} cy={lens.cy} r={lens.radius + 2.5} fill="none" stroke={INK} stroke-width="1.2" />
  {/each}
</g>
