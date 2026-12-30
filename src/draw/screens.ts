import { Container, Graphics } from "pixi.js"
import type { Game, Screen } from "@/src/session/game"
import { INK } from "./look"
import { createHeirsPage } from "./pages/heirs"
import type { Hands, Page } from "./pages/page"
import { paintPlates } from "./pages/painter"
import { type PlateName, plates } from "./pages/plates"
import { createSummaryPage } from "./pages/summary"
import { createTitlePage } from "./pages/title"
import { createUpgradesPage } from "./pages/upgrades"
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

const page = (color = PAPER) =>
  new Graphics().rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(color)

const KEYS =
  "Move: arrows or A D     Jump: Space     Attack: X or J     Plunge: down + attack in the air\n" +
  "Drop: down + jump     Spell: V or I     Dash: Shift or C     Pause: Esc     Choose: Enter     Light: G"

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

const contentOf = (screen: Screen): Container[] => {
  switch (screen.name) {
    case "title":
    case "heirs":
    case "summary":
    case "upgrades":
      return []
    case "run":
      return screen.isPaused ? pausePage() : []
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
    draw({ screen }, { shown }) {
      view.alpha = shown
      const now = JSON.stringify([
        screen.name,
        "chosen" in screen ? screen.chosen : "",
      ])
      if (now === drawnFor) return
      drawnFor = now
      const content = contentOf(screen)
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
  const upgrades = createUpgradesPage(hands)
  const pages: Record<PageName, Page> = {
    title: createTitlePage(hands),
    heirs: createHeirsPage(hands),
    upgrades,
    summary: createSummaryPage(hands),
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
  paintPlates(plateNames, (name, painted) => {
    if (name === "emblems") upgrades.setEmblems(painted)
    else pages[name].setPlate(painted)
  })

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
