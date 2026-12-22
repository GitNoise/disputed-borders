import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { Resvg } from "@resvg/resvg-js"
import { render } from "svelte/server"
import Spread from "./dist-ssr/assets/app.js"

const read = (f) => JSON.parse(readFileSync(new URL(`./public/${f}`, import.meta.url)))
const { body } = render(Spread, { props: { world: read("world.json"), disputed: read("disputed.json") } })
const svg = body.slice(body.indexOf("<svg"), body.lastIndexOf("</svg>") + 6).replace(/<!--.*?-->/gs, "")
writeFileSync("out.svg", svg)
// resvg skips a missing font file and draws in a system font instead.
const fontFiles = [
  "anton/400Regular/Anton_400Regular.ttf",
  "archivo/400Regular/Archivo_400Regular.ttf",
  "archivo/400Regular_Italic/Archivo_400Regular_Italic.ttf",
  "archivo/600SemiBold/Archivo_600SemiBold.ttf",
  "archivo/700Bold/Archivo_700Bold.ttf",
  "space-mono/400Regular/SpaceMono_400Regular.ttf",
  "space-mono/700Bold/SpaceMono_700Bold.ttf",
].map((f) => fileURLToPath(new URL(`./node_modules/@expo-google-fonts/${f}`, import.meta.url)))
const missing = fontFiles.filter((f) => !existsSync(f))
if (missing.length) throw new Error(`Missing font files, run npm install:\n${missing.join("\n")}`)
const png = new Resvg(svg, {
  background: "#f5f2ea",
  fitTo: { mode: "width", value: Number(process.argv[2] ?? 1600) },
  font: {
    loadSystemFonts: true,
    defaultFontFamily: "Archivo",
    fontFiles,
  },
})
  .render()
  .asPng()
writeFileSync(process.argv[3] ?? "out.png", png)
