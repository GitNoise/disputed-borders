import { readFileSync, writeFileSync } from "node:fs"
import { Resvg } from "@resvg/resvg-js"
import { render } from "svelte/server"
import Spread from "./dist-ssr/assets/app.js"

const read = (f) => JSON.parse(readFileSync(new URL(`./public/${f}`, import.meta.url)))
const { body } = render(Spread, { props: { world: read("world.json"), disputed: read("disputed.json") } })
const svg = body.slice(body.indexOf("<svg"), body.lastIndexOf("</svg>") + 6).replace(/<!--.*?-->/gs, "")
writeFileSync("out.svg", svg)
const fonts = "./node_modules/@expo-google-fonts/"
const png = new Resvg(svg, {
  background: "#f5f2ea",
  fitTo: { mode: "width", value: Number(process.argv[2] ?? 1600) },
  font: {
    loadSystemFonts: true,
    defaultFontFamily: "Archivo",
    fontFiles: [
      "anton/400Regular/Anton_400Regular.ttf",
      "archivo/400Regular/Archivo_400Regular.ttf",
      "archivo/400Regular_Italic/Archivo_400Regular_Italic.ttf",
      "archivo/600SemiBold/Archivo_600SemiBold.ttf",
      "archivo/700Bold/Archivo_700Bold.ttf",
      "space-mono/400Regular/SpaceMono_400Regular.ttf",
      "space-mono/700Bold/SpaceMono_700Bold.ttf",
    ].map((f) => fonts + f),
  },
})
  .render()
  .asPng()
writeFileSync(process.argv[3] ?? "out.png", png)
