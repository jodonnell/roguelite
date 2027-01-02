import { Container } from "pixi.js"
import type { Game, Screen } from "@/src/session/game"
import type { Run } from "@/src/sim/state"
import { createMouse } from "@/src/session/mouse"
import { createCardsPage } from "./pages/cards"
import { createChroniclePage } from "./pages/chronicle"
import { createDailyPage } from "./pages/daily"
import { createDebugPage } from "./pages/debug"
import { createEndingPage } from "./pages/ending"
import { createGatePage } from "./pages/gate"
import { createHeirsPage } from "./pages/heirs"
import { isOutside } from "@/src/session/belfry"
import { createBelfryPage } from "./pages/belfry"
import { createBindingsPage } from "./pages/bindings"
import { createHomecomingPage } from "./pages/homecoming"
import { createOpeningPage } from "./pages/opening"
import { createOptionsPage } from "./pages/options"
import type { Hands, Page } from "./pages/page"
import { paintPlates } from "./pages/painter"
import { createPassagePage } from "./pages/passage"
import { createPausePage } from "./pages/pause"
import { type PlateName, plates } from "./pages/plates"
import { createSummaryPage } from "./pages/summary"
import { createTitle } from "./pages/titles"
import type { TitleName } from "./pages/titles/asked"
import { createUpgradesPage } from "./pages/upgrades"
import { createWardrobePage } from "./pages/wardrobe"

type Screens = Readonly<{
  view: Container
  /** Has those pages painted that aren't needed before the first room. */
  paintOthers: () => void
  /** Whether nothing is seen of what is behind the pages. */
  isCovering: () => boolean
  /** Whether the title is painted, or no longer shown. */
  isPainted: (screen: Screen) => boolean
  /** Whether its page has turned. */
  isOpen: (screen: Screen) => boolean
  /** If it `stays`, the page isn't turned yet. */
  draw: (game: Game, seconds: number, stays: boolean) => void
}>

/**
 * In which order pages are painted. Only the first of a family sees the opening, and is in
 * the castle right after it: all other pages would only keep it waiting for its first room.
 */
const platesFor = (hasFamily: boolean, title: TitleName) => {
  const later = (Object.keys(plates) as PlateName[]).filter(
    (name) => !name.startsWith("title") && name !== "opening",
  )
  return hasFamily
    ? { first: [title, ...later], later: [] }
    : { first: [title, "opening"] as const, later }
}

/** Stands for a page that won't be seen, as its glass would take 55 MB. */
const createNoPage = (): Page => ({
  view: new Container(),
  setPlate() {},
  rest() {},
  enter() {},
  draw() {},
})

/** How long it takes to turn a page, in seconds. A press needn't wait for it. */
const TURN_SECONDS = 0.3

type PageName =
  | Exclude<Screen["name"], "run">
  | "pause"
  | "homecoming"
  | "passage"
  | "cards"
  | "options"
  | "bindings"
  | "debug"
/** What is behind these is still seen. */
const PANELS: readonly PageName[] = [
  "pause",
  "cards",
  "options",
  "bindings",
  "debug",
]

/** There is nothing to choose on these: a click anywhere goes on. */
const TURNED: readonly PageName[] = [
  "opening",
  "belfry",
  "homecoming",
  "ending",
  "summary",
  "daily",
]

/** What each page can lead to. All others needn't be on the graphics card. */
const NEXT: Readonly<Record<PageName | "ending run", readonly PageName[]>> = {
  title: ["opening", "heirs", "daily", "chronicle", "options"],
  opening: [],
  heirs: ["title", "upgrades"],
  upgrades: ["wardrobe", "gate"],
  wardrobe: ["upgrades"],
  gate: ["upgrades"],
  summary: ["heirs"],
  chronicle: ["title"],
  daily: ["title"],
  belfry: ["homecoming"],
  homecoming: ["ending", "summary"],
  ending: ["summary"],
  pause: ["options"],
  options: ["bindings", "debug"],
  bindings: ["options"],
  debug: ["options"],
  cards: [],
  passage: [],
  "ending run": ["summary", "belfry", "homecoming", "daily"],
}
/** These come up in the middle of a run, and at once. */
const AT_HAND: readonly PageName[] = ["pause", "cards"]

/** The pages that may be shown next. */
const mayFollow = (
  screen: Screen,
  page: PageName | null,
): readonly PageName[] => {
  if (page) return [...AT_HAND, ...NEXT[page]]
  // It is needed as soon as one goes, and that may be a while after it opened.
  if (screen.name === "run" && screen.run.way) return [...AT_HAND, "passage"]
  const isEnding = screen.name === "run" && !!screen.run.ending
  return isEnding ? NEXT["ending run"] : AT_HAND
}

/** Whether the hero is on its way from one part of the castle to the next. */
const isBetween = ({ passing, step, began }: Run) =>
  passing !== null || (step > 0 && step === began)

const pageOf = (screen: Screen): PageName | null => {
  if (screen.name === "belfry") {
    return isOutside(screen.tale, screen.steps) ? "homecoming" : "belfry"
  }
  if (screen.name !== "run") return screen.name
  if (screen.isPaused) return "pause"
  if (isBetween(screen.run)) return "passage"
  return screen.run.finds.offer ? "cards" : null
}

/** All that is shown besides a run. */
export const createScreens = (
  hands: Hands,
  hasFamily: boolean,
  /** Which of the titles is shown. */
  title: TitleName = "title",
): Screens => {
  const pages: Record<PageName, Page> = {
    title: createTitle(hands, title),
    opening: hasFamily ? createNoPage() : createOpeningPage(hands),
    heirs: createHeirsPage(hands),
    upgrades: createUpgradesPage(hands),
    wardrobe: createWardrobePage(hands),
    summary: createSummaryPage(hands),
    gate: createGatePage(hands),
    passage: createPassagePage(),
    belfry: createBelfryPage(hands),
    homecoming: createHomecomingPage(hands),
    ending: createEndingPage(hands),
    chronicle: createChroniclePage(hands),
    daily: createDailyPage(hands),
    pause: createPausePage(hands),
    cards: createCardsPage(hands),
    options: createOptionsPage(hands),
    bindings: createBindingsPage(hands),
    debug: createDebugPage(hands),
  }
  /** How much of each page is seen, from 0 to 1. */
  const shown = new Map<Page, number>([[pages.title, 1]])
  const view = new Container()
  let current: PageName | null = null
  let isCovering = true
  let isTitlePainted = false
  const panels = new Set(PANELS.map((name) => pages[name]))

  const mouse = createMouse()
  let isSettled = false
  /** A page hears the mouse only while it is meant. One that goes never does. */
  const listen = () => {
    const isTurned = current !== null && TURNED.includes(current)
    const isMeant = isTurned ? mouse.canTurn() : mouse.isAwake()
    for (const [name, { view }] of Object.entries(pages)) {
      view.interactiveChildren = name === current && isSettled && isMeant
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
  const painting = paintPlates(platesFor(hasFamily, title), (name, painted) => {
    const isTitle = name === title
    pages[isTitle ? "title" : (name as PageName)].setPlate(painted)
    if (!isTitle) return
    isTitlePainted = true
    performance.mark("title painted")
  })

  return {
    view,
    paintOthers: painting.goOn,
    isCovering: () => isCovering,
    isPainted: ({ name }) => name !== "title" || isTitlePainted,
    isOpen: ({ name }) => name === "run" || shown.get(pages[name]) === 1,
    draw(game, seconds, stays) {
      const next = hands.menu.page ?? (stays ? current : pageOf(game.screen))
      // The options lie over the title, which goes on behind them.
      const isBehind = hands.menu.page && game.screen.name === "title"
      const behind = isBehind ? pages.title : null
      const isThere = current && next && shown.get(pages[next]) === 1
      if (isThere && next !== current) mouse.sleep()
      else if (next && next !== current) {
        const page = pages[next]
        page.enter(game)
        // The first page is there from the start, so nothing got under the mouse.
        if (current || game.screen.name !== "title") mouse.sleep()
        // The one that comes lies over the one that goes.
        view.addChild(page.view)
        shown.set(page, shown.get(page) ?? 0)
      }
      mouse.wait(seconds)
      current = next
      ;({ isSettled } = game)
      listen()
      const top = next && pages[next]
      isCovering = false
      for (const [page, before] of shown) {
        const way = page === top || page === behind ? 1 : -1
        const part = before + (way * seconds) / TURN_SECONDS
        const now = Math.max(0, Math.min(1, part))
        page.view.visible = now > 0
        if (now === 0 && page !== top) shown.delete(page)
        else shown.set(page, now)
        if (now >= 1 && !panels.has(page)) isCovering = true
        if (now > 0) page.draw(game, { seconds, shown: now })
      }
      const near = new Set(
        mayFollow(game.screen, current).map((name) => pages[name]),
      )
      for (const page of Object.values(pages)) {
        page.rest(!near.has(page) && !shown.has(page))
      }
    },
  }
}
