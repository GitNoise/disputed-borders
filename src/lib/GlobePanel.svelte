<script lang="ts">
  import Globe from "./Globe.svelte"
  import LabelBar from "./LabelBar.svelte"

  import type { GeoPermissibleObjects } from "d3-geo"
  import type { View } from "./geo"

  type Props = {
    view: View
    world: GeoPermissibleObjects
    x: number
    y: number
    size: number
    gap: number
    pinRadius?: number
    callouts?: { area: string; ax: number; ay: number }[]
  }

  let { view, world, x, y, size, gap, pinRadius = 5.6, callouts = [] }: Props = $props()

  const count = $derived(view.entries.length)
</script>

<LabelBar {x} {y} width={size} label={view.name.toUpperCase()} note={size < 200 ? String(count) : `${count} areas`} />
<Globe
  {world}
  areas={view.features}
  numbered={view.entries}
  {size}
  {pinRadius}
  {x}
  y={y + gap}
  callouts={callouts.map((c) => ({ ...c, ax: c.ax - x, ay: c.ay - y - gap }))}
/>
