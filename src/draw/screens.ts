import { Container, Graphics } from "pixi.js"
import { type Game, GO_PLACE, type Screen } from "@/src/session/game"
import type { Heir } from "@/src/sim/heirs"
import { heroes } from "@/src/sim/heroes"
import { costOf, type Legacy } from "@/src/sim/legacy"
import { quirks } from "@/src/sim/quirks"
import type { Run } from "@/src/sim/state"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { drawHero } from "./hero"
import { INK } from "./look"
import type { Hands, Page } from "./pages/page"
import { paintPlates } from "./pages/painter"
import { type PlateName, plates } from "./pages/plates"
import { createTitlePage } from "./pages/title"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"
import { words } from "./words"

type Screens = Readonly<{
  view: Container
  /** Whether nothing is seen of what is behind the pages. */
  isCovering: () => boolean
  draw: (game: Game, seconds: number) => void
}>

const MIDDLE = STAGE_WIDTH / 2
const PAPER = "#f3e8cd"
const PALE = "#8b7f86"
const RED = "#b8402f"

const page = (color = PAPER) =>
  new Graphics().rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(color)

const goldOf = ({ gold }: Legacy) => {
  const coin = new Graphics().circle(MIDDLE - 70, 176, 20)
  coin.fill("#ffd24d").stroke({ color: INK, width: 4 })
  const amount = words(String(gold), MIDDLE - 36, 176, { size: 46 })
  amount.anchor.set(0, 0.5)
  return [coin, amount]
}

const heirCard = (heir: Heir, x: number, isChosen: boolean): Container => {
  const card = new Container()
  const hero = heroes[heir.hero]
  const quirk = quirks[heir.quirk]
  const paper = new Graphics()
    .roundRect(-250, -370, 500, 740, 26)
    .fill(isChosen ? "#fffaf0" : "#e6d9ba")
    .stroke({ color: isChosen ? RED : PALE, width: isChosen ? 10 : 4 })
  const picture = drawHero(heir.hero)
  picture.scale.set(1.7)
  picture.position.set(-20, -20)
  card.addChild(
    paper,
    picture,
    words(heir.name, 0, 42, { size: 36 }),
    words(hero.name, 0, 90, { size: 30, color: RED }),
    words(hero.blurb, 0, 156, { size: 24, wrap: 430 }),
    words(quirk.name, 0, 240, { size: 30, color: "#4d6b8a" }),
    words(quirk.blurb, 0, 302, { size: 24, wrap: 430 }),
  )
  card.position.set(x, isChosen ? 590 : 610)
  return card
}

const KEYS =
  "Move: arrows or A D     Jump: Space     Attack: X or J     Plunge: down + attack in the air\n" +
  "Drop: down + jump     Spell: V or I     Dash: Shift or C     Pause: Esc     Choose: Enter     Light: G"

const heirsPage = (
  { heirs, chosen }: Extract<Screen, { name: "heirs" }>,
  legacy: Legacy,
) => [
  page(),
  words("Who goes up to the belfry next?", MIDDLE, 90, { size: 60 }),
  ...goldOf(legacy),
  ...heirs.map((heir, i) =>
    heirCard(heir, MIDDLE + (i - 1) * 560, i === chosen),
  ),
  words(KEYS, MIDDLE, 1020, { size: 24, color: PALE }),
]

const onPage = ({ x, y }: { x: number; y: number }) => ({
  x: 160 + (x / 100) * (STAGE_WIDTH - 320),
  y: 170 + (y / 100) * 760,
})

const upgradeCard = (name: UpgradeName, legacy: Legacy, isChosen: boolean) => {
  const { name: title, levels, page: place } = upgrades[name]
  const level = legacy.levels[name] ?? 0
  const cost = costOf(legacy, name)
  const canBuy = cost !== null && cost <= legacy.gold
  const card = new Container()
  const paper = new Graphics()
    .roundRect(-180, -110, 360, 220, 18)
    .fill(level > 0 ? "#fbe3a8" : "#ece2c8")
    .stroke({ color: isChosen ? RED : PALE, width: isChosen ? 9 : 3 })
  for (let i = 0; i < levels; i += 1) {
    const x = (i - (levels - 1) / 2) * 34
    paper.circle(x, 12, 11).fill(i < level ? "#d99a2b" : "#ffffff")
    paper.circle(x, 12, 11).stroke({ color: INK, width: 3 })
  }
  const price = cost === null ? "complete" : `${cost} gold`
  card.addChild(
    paper,
    words(title, 0, -56, { size: 32, color: level > 0 ? INK : "#6f6570" }),
    words(price, 0, 66, { size: 28, color: canBuy ? "#3f7a3a" : PALE }),
  )
  const { x, y } = onPage(place)
  card.position.set(x, y)
  return card
}

const upgradesPage = (
  { heir, chosen }: Extract<Screen, { name: "upgrades" }>,
  legacy: Legacy,
) => {
  const go = onPage(GO_PLACE)
  const isGoing = chosen === "go"
  const button = new Graphics()
    .roundRect(go.x - 260, go.y - 44, 520, 88, 24)
    .fill(isGoing ? RED : "#e6d9ba")
    .stroke({ color: INK, width: 5 })
  const names = Object.keys(upgrades) as UpgradeName[]
  const hint = isGoing ? `${heir.name} is ready to go.` : upgrades[chosen].blurb
  return [
    page(),
    words("The book of those who went before", MIDDLE, 90, { size: 54 }),
    ...goldOf(legacy),
    ...names.map((name) => upgradeCard(name, legacy, name === chosen)),
    words(hint, MIDDLE, 558, { size: 36, color: "#4d6b8a" }),
    button,
    words("Up to the belfry", go.x, go.y, {
      size: 40,
      color: isGoing ? "#ffffff" : INK,
    }),
  ]
}

const summaryPage = ({ heir, ending, gold, rooms }: Run, legacy: Legacy) => {
  const seen = rooms.filter(({ isVisited }) => isVisited).length
  const colored = rooms.filter(({ color }) => color >= 1).length
  const hasWon = ending === "won"
  const picture = drawHero(heir.hero)
  picture.scale.set(1.8)
  picture.position.set(MIDDLE, 520)
  if (!hasWon) picture.rotation = -1.45
  return [
    page(hasWon ? "#fdf0c8" : "#d9d3cf"),
    words(
      hasWon
        ? "The bell is quiet at last"
        : `Here ends the tale of ${heir.name}`,
      MIDDLE,
      130,
      { size: 60 },
    ),
    picture,
    words(`${gold} gold for those who come after`, MIDDLE, 650, { size: 44 }),
    words(
      `${seen} of ${rooms.length} rooms seen, ${colored} with their color back`,
      MIDDLE,
      730,
      { size: 34, color: "#6f6570" },
    ),
    words(`${legacy.gold} gold in all`, MIDDLE, 800, {
      size: 34,
      color: "#6f6570",
    }),
    words("Press jump to turn the page", MIDDLE, 960, { size: 32, color: RED }),
  ]
}

const pausePage = () => {
  const shade = page(INK)
  shade.alpha = 0.7
  const light = { color: PAPER }
  return [
    shade,
    words("A bookmark", MIDDLE, 420, { ...light, size: 72 }),
    words(KEYS, MIDDLE, 580, { ...light, size: 28 }),
  ]
}

const plateNames = Object.keys(plates) as PlateName[]

const contentOf = (screen: Screen, legacy: Legacy): Container[] => {
  switch (screen.name) {
    case "title":
      return []
    case "heirs":
      return heirsPage(screen, legacy)
    case "upgrades":
      return upgradesPage(screen, legacy)
    case "run":
      return screen.isPaused ? pausePage() : []
    case "summary":
      return summaryPage(screen.run, legacy)
  }
}

/** All that was here before the pages were of glass. */
const createOldPage = (): Page => {
  const view = new Container()
  let drawnFor = ""
  return {
    view,
    setPlate() {},
    enter() {},
    draw({ screen, legacy }, { shown }) {
      view.alpha = shown
      const now = JSON.stringify([
        screen.name,
        "chosen" in screen ? screen.chosen : "",
        legacy,
      ])
      if (now === drawnFor) return
      drawnFor = now
      const content = contentOf(screen, legacy)
      if (content.length === 0) return
      for (const child of view.removeChildren()) {
        child.destroy({ children: true })
      }
      view.addChild(...content)
    },
  }
}

/** How long it takes to turn a page, in seconds. A press needn't wait for it. */
const TURN_SECONDS = 0.3

type PageName = Exclude<Screen["name"], "run"> | "pause"

const pageOf = (screen: Screen): PageName | null => {
  if (screen.name !== "run") return screen.name
  return screen.isPaused ? "pause" : null
}

/** All that is shown besides a run. */
export const createScreens = (hands: Hands): Screens => {
  const old = createOldPage()
  const pages: Record<PageName, Page> = {
    title: createTitlePage(hands),
    heirs: old,
    upgrades: old,
    summary: old,
    pause: old,
  }
  /** How much of each page is seen, from 0 to 1. */
  const shown = new Map<Page, number>([[pages.title, 1]])
  const view = new Container()
  let current: PageName | null = null
  let isCovering = true

  for (const page of new Set(Object.values(pages))) {
    page.view.visible = false
    view.addChild(page.view)
  }
  paintPlates(plateNames, (name, painted) => pages[name].setPlate(painted))

  return {
    view,
    isCovering: () => isCovering,
    draw(game, seconds) {
      const next = pageOf(game.screen)
      if (next && next !== current) {
        const page = pages[next]
        page.enter(game)
        // The one that comes lies over the one that goes.
        view.addChild(page.view)
        shown.set(page, shown.get(page) ?? 0)
      }
      current = next
      const top = next && pages[next]
      isCovering = false
      for (const [page, before] of shown) {
        const way = page === top ? 1 : -1
        const part = before + (way * seconds) / TURN_SECONDS
        const now = Math.max(0, Math.min(1, part))
        page.view.visible = now > 0
        if (now === 0 && page !== top) shown.delete(page)
        else shown.set(page, now)
        if (now >= 1) isCovering = true
        if (now > 0) page.draw(game, { seconds, shown: now })
      }
    },
  }
}
