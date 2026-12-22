<script lang="ts">
  import { geoPath } from "d3-geo"

  import { dodge } from "./dodge"
  import { collection, fullGlobe, globeProjection, graticule } from "./geo"
  import { BLUE, DISPUTE, INK, LAND, PAPER, SANS, SEA } from "./theme"

  import type { GeoPermissibleObjects } from "d3-geo"
  import type { Circle } from "./dodge"
  import type { Area, Entry } from "./geo"

  type Callout = { area: string; ax: number; ay: number }
  type Props = {
    world: GeoPermissibleObjects
    areas: Area[]
    fit?: Area[]
    numbered: Entry[]
    obstacles?: Circle[]
    callouts?: Callout[]
    margin?: number
    size: number
    inset?: number
    pinRadius?: number
    x?: number
    y?: number
  }

  let { world, areas, fit, numbered, obstacles = [], callouts = [], margin = 1, size, inset = 0, pinRadius = 5.6, x = 0, y = 0 }: Props = $props()

  const id = $props.id()
  const projection = $derived(fit ? globeProjection(fit, size, inset) : fullGlobe(areas, size))
  const path = $derived(geoPath(projection).digits(1).pointRadius(1.5))
  const pins = $derived(
    dodge(
      numbered.flatMap((entry) => {
        const xy = projection(entry.centre)
        return xy ? [{ entry, x: xy[0], y: xy[1] }] : []
      }),
      { r: pinRadius, size, margin, obstacles },
    ),
  )
  // A story's line runs from its anchor (in this globe's frame) to a ring
  // around its pin, wherever crowding moved the pin.
  const leaders = $derived(
    callouts.flatMap(({ area, ax, ay }) => {
      const pin = pins.find((p) => p.entry.feature.properties.area === area)
      if (!pin) return []
      const ring = pinRadius + 2.5
      const len = Math.hypot(pin.cx - ax, pin.cy - ay) || 1
      return [{ area, ax, ay, cx: pin.cx, cy: pin.cy, ring, ex: pin.cx - ((pin.cx - ax) / len) * ring, ey: pin.cy - ((pin.cy - ay) / len) * ring }]
    }),
  )
</script>

<!-- A round map: paper sea, blue land, disputed areas and pins in pink.
     Without `fit` it is the whole globe turned to face its areas; with
     `fit` it is a close-up of those areas. Pins carry the list
     number; a pin moved to clear its neighbours has a line to its spot. -->
<svg {x} {y} width={size} height={size} viewBox="0 0 {size} {size}" overflow="visible">
  <clipPath id="{id}-round"><circle cx={size / 2} cy={size / 2} r={size / 2} /></clipPath>
  <g clip-path="url(#{id}-round)">
    <rect width={size} height={size} fill={SEA} />
    <path d={path(graticule)} fill="none" stroke={BLUE} stroke-width="0.5" stroke-opacity="0.22" />
    <path d={path({ type: "Sphere" })} fill="none" stroke={INK} stroke-width="3" />
    <path d={path(world)} fill={LAND} stroke={PAPER} stroke-width="0.5" />
    <path d={path(collection(areas))} fill={DISPUTE} stroke={DISPUTE} stroke-width="1.2" />
    {#each pins.filter((p) => p.shifted) as pin (pin.entry.number)}
      <line x1={pin.x} y1={pin.y} x2={pin.cx} y2={pin.cy} stroke={INK} stroke-width="2.4" stroke-linecap="round" />
      <line x1={pin.x} y1={pin.y} x2={pin.cx} y2={pin.cy} stroke={PAPER} stroke-width="1" stroke-linecap="round" />
    {/each}
    {#each pins as pin (pin.entry.number)}
      <circle cx={pin.cx} cy={pin.cy} r={pinRadius} fill={DISPUTE} stroke={PAPER} stroke-width="1.3" />
      <text
        x={pin.cx}
        y={pin.cy + pinRadius * 0.43}
        fill={PAPER}
        text-anchor="middle"
        font-family={SANS}
        font-weight="700"
        font-size={pinRadius * 1.28}>{pin.entry.number}</text
      >
    {/each}
  </g>
  {#each leaders as l (l.area)}
    <line x1={l.ax} y1={l.ay} x2={l.ex} y2={l.ey} stroke={INK} stroke-width="1" />
    <circle cx={l.cx} cy={l.cy} r={l.ring} fill="none" stroke={INK} stroke-width="1.2" />
  {/each}
</svg>
