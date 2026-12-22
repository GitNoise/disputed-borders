<script lang="ts">
  import AreaColumns from "./AreaColumns.svelte"
  import AreaList from "./AreaList.svelte"
  import GlobePanel from "./GlobePanel.svelte"
  import LabelBar from "./LabelBar.svelte"
  import LeadGlobe from "./LeadGlobe.svelte"
  import PartyBars from "./PartyBars.svelte"
  import SpendingColumn from "./SpendingColumn.svelte"
  import Stat from "./Stat.svelte"
  import Story from "./Story.svelte"
  import VerticalWord from "./VerticalWord.svelte"
  import { AREA_COUNTS } from "./parties"
  import { STORIES } from "./stories"
  import { buildViews, centreOf, fullGlobe } from "./geo"
  import {
    INTERSTATE,
    KASHMIR_IMPORTS,
    PAKISTAN_SPENDING,
    TAIWAN_SPENDING,
    UKRAINE_IMPORTS,
    UKRAINE_SPENDING,
  } from "./sipri"
  import { DISPUTE, DISPUTE_TINT, FIGURE, INK, MONO, PAPER, POSTER, QUIET, SANS } from "./theme"

  import type { GeoPermissibleObjects } from "d3-geo"
  import type { Area } from "./geo"

  type Props = { world: GeoPermissibleObjects; disputed: { features: Area[] } }

  let { world, disputed }: Props = $props()

  // Two facing pages. The right page is the left one turned half round:
  // where one has globes above and a list below, the other has the list
  // above and globes below. The lead globe sits across the fold between.
  const PAGE = 800
  const OUTER = 44
  const TOP = 44
  const FOOT = 1100
  const HEIGHT = 1206
  const FOLD = 16
  const GAP = 16
  const WORD = 126
  const WORD_W = 110
  const LEAD = 600
  const BAR = 30
  const LINE = 12.2
  const SIDE = 314
  const SMALL = (SIDE - GAP) / 2
  const FLAT = 97
  const FLAT_H = 85

  const A = OUTER
  const B = A + WORD_W + GAP
  const C = PAGE * 2 - OUTER - WORD_W - GAP - SIDE
  const D = PAGE * 2 - OUTER - WORD_W
  const M = PAGE - LEAD / 2

  const GROUP = BAR + SIDE + GAP + BAR + SMALL
  const lowerTop = TOP + GROUP + GAP
  const leadY = (TOP + FOOT - LEAD - BAR) / 2 + 20
  const bandY = leadY + BAR + LEAD + 14
  const half = LEAD / 2 - FOLD
  const copyW = LEAD / 2 - 138
  const keyX = M + LEAD - copyW

  // What each continent's list adds up to, read from its kinds of dispute.
  const leads: Record<string, string> = {
    Africa: "Spain and France never left.",
    "South America": "Quiet, except Venezuela's claim.",
    "North America": "Mostly small islands and reefs.",
    Europe: "One war, over Russia's claims.",
    "Open ocean": "All still British or French.",
    Oceania: "Small states versus big powers.",
  }
  const KINDS = [
    ["border", "where the line runs"],
    ["island", "who owns it"],
    ["sovereignty", "who rules the area"],
    ["colonial", "held since empire"],
    ["occupation", "held by force"],
    ["breakaway", "a self-declared state"],
    ["buffer zone", "a strip between sides"],
    ["lease", "rented out"],
    ["unclaimed", "wanted by no one"],
  ]
  const views = $derived(buildViews(disputed))
  const pick = (...names: string[]) => names.map((n) => views.find((v) => v.name === n)!)
  const asia = $derived(pick("Asia")[0])
  const leftViews = $derived(pick("Africa", "South America", "North America"))
  const rightViews = $derived(pick("Europe", "Open ocean", "Oceania"))
  const total = $derived(String(views.reduce((sum, v) => sum + v.entries.length, 0)))
  const asiaSplit = $derived(Math.ceil(asia.entries.length / 2))
  // The pins, by continent, of the areas a SIPRI figure belongs to.
  const pinsFor = (areas: Record<string, string[]> = {}) =>
    Object.entries(areas).map(([continent, names]) => {
      const view = views.find((v) => v.name === continent)!
      const numbers = names.map((n) => view.entries.find((e) => e.feature.properties.area === n)!.number)
      return { label: continent.toUpperCase(), numbers: numbers.sort((a, b) => a - b) }
    })

  // Each story's line leaves from the midpoint of the box side facing its
  // area: top or bottom, or a side when the area sits level with the box.
  const frames = $derived({
    Asia: { areas: asia.features, x: M, y: leadY + BAR, size: LEAD },
    Africa: { areas: leftViews[0].features, x: B, y: TOP + BAR, size: SIDE },
  })
  const anchored = $derived(
    STORIES.map((story) => {
      const frame = frames[story.globe as keyof typeof frames]
      const area = frame.areas.find((a) => a.properties.area === story.area)!
      const [px, py] = fullGlobe(frame.areas, frame.size)(centreOf(area))!
      const [tx, ty] = [frame.x + px, frame.y + py]
      const [left, top] = [story.at[0] - 4, story.at[1] - 4]
      const [right, bottom] = [left + story.width, story.at[1] + 18 + story.lines.length * 13.5]
      const [midX, midY] = [(left + right) / 2, (top + bottom) / 2]
      const level = ty > top && ty < bottom
      const [ax, ay] = level
        ? [tx < left ? left : right, midY]
        : [midX, ty < top ? top : bottom]
      return { ...story, ax, ay }
    }),
  )
  const calloutsFor = (globe: string) =>
    anchored.filter((s) => s.globe === globe).map(({ area, ax, ay }) => ({ area, ax, ay }))
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 {PAGE * 2} {HEIGHT}"
  width={PAGE * 2}
  height={HEIGHT}
  role="img"
  aria-label="Disputed borders and territories: {total} disputed areas, mapped by continent, with military figures from SIPRI"
  style="max-width: 100%; height: auto; font-family: {SANS};"
>
  <rect width={PAGE * 2} height={HEIGHT} fill={PAPER} />

  <!-- The outer words stand on their edges, the inner ones lie flat. -->
  <VerticalWord text="DISPUTED" baseline={A + WORD_W} y={TOP} size={WORD} from="head" />
  <VerticalWord text="TERRITORIES" baseline={D} y={FOOT} size={WORD} from="foot" down />
  <g fill={INK} font-family={POSTER} font-size={FLAT}>
    <text x={B} y={FOOT} textLength={SIDE} lengthAdjust="spacingAndGlyphs">BORDERS</text>
    <text x={C + SIDE} y={TOP + FLAT_H} text-anchor="end">AND</text>
  </g>

  <!-- Left page: globes above, lists below. -->
  <GlobePanel view={leftViews[0]} {world} x={B} y={TOP} size={SIDE} gap={BAR} pinRadius={6.8} callouts={calloutsFor("Africa")} />
  {#each leftViews.slice(1) as view, i (view.name)}
    <GlobePanel {view} {world} x={B + i * (SMALL + GAP)} y={TOP + BAR + SIDE + GAP} size={SMALL} gap={BAR} pinRadius={6.2} />
  {/each}
  <AreaList x={B} y={lowerTop} width={SMALL} views={leftViews.slice(0, 1)} lineHeight={LINE} {leads} />
  <AreaList x={B + SMALL + GAP} y={lowerTop} width={SMALL} views={leftViews.slice(1)} lineHeight={LINE} {leads} />
  {#each [UKRAINE_SPENDING, TAIWAN_SPENDING] as stat, i (stat.value)}
    <Stat x={B + i * (SMALL + GAP)} y={lowerTop + 290} {...stat} pins={pinsFor(stat.areas)} width={SMALL} size={34} />
  {/each}
  <SpendingColumn x={A} y={TOP + 520} width={WORD_W} height={FOOT - TOP - 520} areas={AREA_COUNTS} />

  <!-- Right page: lists above, globes below. -->
  <LabelBar x={C} y={TOP} width={SMALL} label="KINDS OF DISPUTE" />
  <g font-size="8.75">
    {#each KINDS as [kind, meaning], i (kind)}
      <text x={C} y={TOP + 31 + i * 9.2} fill={INK} font-style="italic">{kind}</text>
      <text x={C + 54} y={TOP + 31 + i * 9.2} fill={QUIET}>{meaning}</text>
    {/each}
  </g>
  <AreaList x={C} y={TOP + 344} width={SMALL} views={rightViews.slice(0, 1)} lineHeight={LINE} {leads} />
  <AreaList x={C + SMALL + GAP} y={TOP + 344} width={SMALL} views={rightViews.slice(1)} lineHeight={LINE} {leads} />
  <PartyBars x={C} y={TOP + 112} width={SIDE} />
  {#each [UKRAINE_IMPORTS, KASHMIR_IMPORTS] as stat, i (stat.value)}
    <Stat x={C + i * (SMALL + GAP)} y={TOP + 244} {...stat} pins={pinsFor(stat.areas)} width={SMALL} size={34} />
  {/each}
  {#each rightViews.slice(1) as view, i (view.name)}
    <GlobePanel {view} {world} x={C + i * (SMALL + GAP)} y={FOOT - GROUP} size={SMALL} gap={BAR} pinRadius={6.2} />
  {/each}
  <GlobePanel view={rightViews[0]} {world} x={C} y={FOOT - SIDE - BAR} size={SIDE} gap={BAR} pinRadius={6.8} />
  <!-- The right edge column of figures, under its own heading. It starts
       below the flat AND, so the two do not read as one phrase. -->
  <LabelBar x={D} y={TOP} width={WORD_W} label="CONTEXT" />
  <g fill={INK} font-size="11.5">
    {#each ["Where disputes turn", "into spending and", "war. SIPRI, 2025"] as line, i (i)}
      <text x={D} y={TOP + 40 + i * 14.5}>{line}</text>
    {/each}
  </g>
  {#each [INTERSTATE, PAKISTAN_SPENDING] as stat, i (stat.value)}
    <Stat x={D} y={TOP + FLAT_H + 18 + i * 204} {...stat} pins={pinsFor(stat.areas)} width={WORD_W} size={34} />
  {/each}

  <!-- Across the fold: the total, the lead globe and its list. -->
  <text x={PAGE} y={TOP + 160} fill={DISPUTE} font-family={POSTER} font-size="206" text-anchor="middle">{total}</text>
  <text x={PAGE} y={TOP + 200} fill={INK} font-family={POSTER} font-size="34" text-anchor="middle" letter-spacing="1"
    >DISPUTED AREAS WORLDWIDE</text
  >
  <text x={PAGE} y={TOP + 224} fill={INK} font-size="15" text-anchor="middle"
    >Most are not wars, but old border lines, small islands and colonial leftovers.</text
  >
  <LabelBar x={M} y={TOP} width={copyW} label="WHAT COUNTS" />
  <g fill={INK} font-size="15">
    <text x={M} y={TOP + 48}><tspan fill={DISPUTE} font-weight="700">Disputes</tspan> over the</text>
    <text x={M} y={TOP + 68}>possession or control</text>
    <text x={M} y={TOP + 88}>of land between two</text>
    <text x={M} y={TOP + 108}>or more political</text>
    <text x={M} y={TOP + 128}>entities</text>
  </g>
  <LabelBar x={keyX} y={TOP} width={copyW} label="HOW TO READ" />
  <g fill={INK} font-family={MONO} font-size="11.5">
    <circle cx={keyX + 8} cy={TOP + 40} r="7" fill={DISPUTE} stroke={INK} stroke-width="0.8" />
    <text fill={PAPER} x={keyX + 8} y={TOP + 43.2} font-family={SANS} font-weight="700" font-size="9" text-anchor="middle">1</text>
    <text x={keyX + 24} y={TOP + 44}>Area, numbered</text>
    <text x={keyX + 24} y={TOP + 57}>as in its list</text>
    <rect x={keyX + 1.5} y={TOP + 68} width="13" height="13" fill={DISPUTE} />
    <text x={keyX + 24} y={TOP + 79}>Disputed area</text>
    <circle cx={keyX + 8} cy={TOP + 96} r="6.5" fill="none" stroke={INK} stroke-width="1.3" />
    <text x={keyX + 24} y={TOP + 100}>Numbered in the</text>
    <text x={keyX + 24} y={TOP + 113}>close-up circle</text>
    <!-- Figure colours say what a figure is about. -->
    <text x={keyX + 8} y={TOP + 134} fill={DISPUTE} font-family={POSTER} font-size="17" text-anchor="middle">12</text>
    <text x={keyX + 24} y={TOP + 133}>Disputed areas</text>
    <text x={keyX + 8} y={TOP + 152} fill={FIGURE} font-family={POSTER} font-size="17" text-anchor="middle">12</text>
    <text x={keyX + 24} y={TOP + 151}>Conflict context</text>
  </g>
  <LeadGlobe view={asia} {world} x={M} y={leadY} size={LEAD} gap={BAR} callouts={calloutsFor("Asia")} />
  <AreaColumns x={M} y={bandY} width={half} name="ASIA" entries={asia.entries.slice(0, asiaSplit)} lineHeight={13.2} lead="Here, disputes come with armies:" />
  <AreaColumns
    x={PAGE + FOLD}
    y={bandY}
    width={half}
    name="ASIA"
    entries={asia.entries.slice(asiaSplit)}
    lineHeight={13.2}
    lead="nuclear rivals, a divided Korea, contested seas."
  />

  <!-- Stories hidden in the data, for a closer look. -->
  {#each anchored as story (story.area)}
    <Story x={story.at[0]} y={story.at[1]} title={story.title} lines={story.lines} />
  {/each}

  <!-- Running feet, one per page. -->
  <g fill={INK} font-family={MONO} font-size="9.4">
    <rect x={OUTER} y={FOOT + 14} width={PAGE - OUTER - FOLD} height="1" />
    <rect x={PAGE + FOLD} y={FOOT + 14} width={PAGE - OUTER - FOLD} height="1" />
    <text x={OUTER} y={FOOT + 31}
      >Maps and areas: Natural Earth 5.1.2 (May 2022). Its Seven seas is our Open ocean. Most areas also uses my own research.</text
    >
    <text x={OUTER} y={FOOT + 45}>Kinds of dispute: my reading of Wikipedia, UN and ICJ documents and news, Dec 2026. NML = no man’s land.</text>
    <text x={OUTER} y={FOOT + 59}>Kashmir alone is seven areas, held by India, Pakistan and China. Missing: Russia’s 2022 claims on Kherson and Zaporizhzhia.</text>
    <text x={OUTER} y={FOOT + 73}>One fix: Serranilla Bank and Bajo Nuevo had swapped places in the data (Natural Earth issue #1022).</text>
    <text x={PAGE * 2 - OUTER} y={FOOT + 31} text-anchor="end"
      >Conflict and military figures: SIPRI, Trends in World Military Expenditure, 2025; Trends in International Arms Transfers, 2025;</text
    >
    <text x={PAGE * 2 - OUTER} y={FOOT + 45} text-anchor="end"
      >SIPRI Yearbook 2026. Partly estimates; rises in real terms. Arms imports are shares by volume, not value.</text
    >
    <text x={PAGE * 2 - OUTER} y={FOOT + 59} text-anchor="end"
      >* Resolved since 2022: Hans Island, the rock of the ‘whisky war’, split by treaty (2022); Artsakh, taken over by Azerbaijan (2023);</text
    >
    <text x={PAGE * 2 - OUTER} y={FOOT + 73} text-anchor="end">Mbane, held by Gabon since 1972, but the ICJ sided with Equatorial Guinea (2025).</text>
    <text x={PAGE * 2 - OUTER} y={FOOT + 87} text-anchor="end">Graphic: Patrick Wojda</text>
  </g>
</svg>
