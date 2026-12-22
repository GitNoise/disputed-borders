import { mount } from "svelte"

import Spread from "./lib/Spread.svelte"

const target = document.getElementById("chart")!

try {
  const [world, disputed] = await Promise.all(
    ["world.json", "disputed.json"].map((file) => fetch(file).then((r) => r.json())),
  )
  target.textContent = ""
  mount(Spread, { target, props: { world, disputed } })
} catch (error) {
  target.textContent = `Could not draw the map: ${(error as Error).message}`
}
