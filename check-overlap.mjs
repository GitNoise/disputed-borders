// Reads the rendered SVG and tests every pair of circles on each map.
import { readFileSync } from "node:fs"
const svg = readFileSync("out.svg", "utf8")
const num = (t, k) => Number(t.match(new RegExp(`\\b${k}="([-\\d.]+)"`))[1])
let pins = 0, bad = 0, tightest = Infinity
const maps = svg.split(/<svg /).slice(2)
for (const [i, part] of maps.entries()) {
  const body = part.slice(0, part.indexOf("</svg>"))
  const size = num("<svg " + part.slice(0, part.indexOf(">")), "width")
  const cs = [...body.matchAll(/<circle [^>]*fill="#ff4fae"[^>]*>/g)].map(([t]) => ({ x: num(t, "cx"), y: num(t, "cy"), r: num(t, "r") }))
  pins += cs.length
  cs.forEach((a, n) => {
    for (const b of cs.slice(n + 1)) {
      const clear = Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r
      tightest = Math.min(tightest, clear)
      if (clear < 1) bad++
    }
    if (Math.hypot(a.x - size / 2, a.y - size / 2) + a.r > size / 2) bad++
  })
  console.log(`map ${i + 1}: size ${size.toFixed(0)}, pins ${cs.length}`)
}
console.log({ pins, overlaps: bad, tightestGap: Number(tightest.toFixed(2)) })
