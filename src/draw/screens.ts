import { Container } from "pixi.js"
import type { Game, Screen } from "@/src/session/game"
import { createMouse } from "@/src/session/mouse"
import { createCardsPage } from "./pages/cards"
import { createHeirsPage } from "./pages/heirs"
import type { Hands, Page } from "./pages/page"
import { paintPlates } from "./pages/painter"
import { createPausePage } from "./pages/pause"
import { type PlateName, plates } from "./pages/plates"
import { createSummaryPage } from "./pages/summary"
import { createTitlePage } from "./pages/title"
import { createUpgradesPage } from "./pages/upgrades"

type Screens = Readonly<{
  view: Container
  /** Whether nothing is seen of what is behind the pages. */
  isCovering: () => boolean
  /** Whether the title is painted, or no longer shown. */
  isPainted: (screen: Screen) => boolean
  /** If it `stays`, the page isn't turned yet. */
  draw: (game: Game, seconds: number, stays: boolean) => void
}>

const plateNames = Object.keys(plates) as PlateName[]

/** How long it takes to turn a page, in seconds. A press needn't wait for it. */
const TURN_SECONDS = 0.3

type PageName = Exclude<Screen["name"], "run"> | "pause" | "cards"

const pageOf = (screen: Screen): PageName | null => {
  if (screen.name !== "run") return screen.name
  if (screen.isPaused) return "pause"
  return screen.run.finds.offer ? "cards" : null
}

/** All that is shown besides a run. */
export const createScreens = (hands: Hands): Screens => {
  const upgrades = createUpgradesPage(hands)
  const pages: Record<PageName, Page> = {
    title: createTitlePage(hands),
    heirs: createHeirsPage(hands),
    upgrades,
    summary: createSummaryPage(hands),
    pause: createPausePage(hands),
    cards: createCardsPage(hands),
  }
  /** These lie over a run that can still be seen. */
  const overRun: readonly Page[] = [pages.pause, pages.cards]
  /** How much of each page is seen, from 0 to 1. */
  const shown = new Map<Page, number>([[pages.title, 1]])
  const view = new Container()
  let current: PageName | null = null
  let isCovering = true
  let isTitlePainted = false

  const mouse = createMouse()
  let isSettled = false
  /** A page hears the mouse only while it is meant. One that goes never does. */
  const listen = () => {
    for (const [name, { view }] of Object.entries(pages)) {
      view.interactiveChildren =
        name === current && isSettled && mouse.isAwake()
    }
  }
  // Heard before Pixi hears it, so that the page is awake by then.
  for (const type of ["pointermove", "pointerdown"] as const) {
    window.addEventListener(
      type,
      ({ clientX, clientY }) => {
        mouse.moveTo(clientX, clientY)
        listen()
      },
      { capture: true },
    )
  }

  for (const page of new Set(Object.values(pages))) {
    page.view.visible = false
    view.addChild(page.view)
  }
  paintPlates(plateNames, (name, painted) => {
    if (name === "emblems") upgrades.setEmblems(painted)
    else pages[name].setPlate(painted)
    if (name !== "title") return
    isTitlePainted = true
    performance.mark("title painted")
  })

  return {
    view,
    isCovering: () => isCovering,
    isPainted: ({ name }) => name !== "title" || isTitlePainted,
    draw(game, seconds, stays) {
      const next = stays ? current : pageOf(game.screen)
      if (next && next !== current) {
        const page = pages[next]
        page.enter(game)
        // The first page is there from the start, so nothing got under the mouse.
        if (current || game.screen.name !== "title") mouse.sleep()
        // The one that comes lies over the one that goes.
        view.addChild(page.view)
        shown.set(page, shown.get(page) ?? 0)
      }
      current = next
      ;({ isSettled } = game)
      listen()
      const top = next && pages[next]
      isCovering = false
      for (const [page, before] of shown) {
        const way = page === top ? 1 : -1
        const part = before + (way * seconds) / TURN_SECONDS
        const now = Math.max(0, Math.min(1, part))
        page.view.visible = now > 0
        if (now === 0 && page !== top) shown.delete(page)
        else shown.set(page, now)
        if (now >= 1 && !overRun.includes(page)) isCovering = true
        if (now > 0) page.draw(game, { seconds, shown: now })
      }
    },
  }
}
