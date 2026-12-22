// A ring wound the wrong way makes d3 fill the whole globe except the area.
import { readFileSync } from "node:fs"
import { geoArea, geoCentroid } from "d3-geo"
const fs = JSON.parse(readFileSync("public/disputed.json")).features
console.log("inverted:", fs.filter((f) => geoArea(f) > 2 * Math.PI).map((f) => f.properties.area))
for (const f of fs.filter((f) => ["Donetsk", "Luhansk", "Kherson", "Zaporizhzhia"].includes(f.properties.area)))
  console.log(f.properties.area, geoCentroid(f).map((v) => v.toFixed(1)).join(","), (geoArea(f) * 6371 ** 2).toFixed(0), "km²")
