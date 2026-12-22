import { readFileSync } from "node:fs"
import { geoCentroid, geoDistance } from "d3-geo"
const d = JSON.parse(readFileSync("public/disputed.json"))
const by = Object.groupBy(d.features.filter((f) => !["Hans Island", "Artsakh"].includes(f.properties.area)), (f) => f.properties.continent)
for (const [name, fs] of Object.entries(by)) {
  const c = fs.map((f) => geoCentroid(f))
  const mid = geoCentroid({ type: "MultiPoint", coordinates: c })
  const far = Math.max(...c.map((p) => geoDistance(mid, p))) * 180 / Math.PI
  console.log(name.padEnd(26), "pins", c.length, "centre", mid.map((v) => v.toFixed(0)).join(","), "farthest pin", far.toFixed(0) + "° of 90")
}
