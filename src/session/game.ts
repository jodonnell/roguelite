import type { CandleName } from "@/src/sim/candles"
import { dailyOf, endDaily } from "@/src/sim/daily"
import { type DeedName, deedNames } from "@/src/sim/deeds"
import { chronicle } from "@/src/sim/deeds/stepDeeds"
import { endingOf, type EndingPart } from "@/src/sim/endings"
import { hasGate, openCandles, toggleCandle } from "@/src/sim/gate"
import { drawHeirs, type Heir, statsOf } from "@/src/sim/heirs"
import {
  buy,
  endRun,
  isOpen,
  type Legacy,
  startColorOf,
} from "@/src/sim/legacy"
import { draw } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { type Buttons, NO_BUTTONS } from "./buttons"
import { GO_PLACE, nextPlace, placeOfFeather } from "./feathers"
import type { TitleChoice } from "./menu"
import { deedPlaces, gatePlaces } from "./places"
import { loadLegacy, type SaveStorage, saveLegacy } from "./save"

/** What is shown now, and what is chosen on it. */
export type Screen =
  | {
      name: "title"
      /** What there is on it. A family that has just begun has less. */
      choices: readonly TitleChoice[]
    }
  | { name: "heirs"; heirs: readonly Heir[]; chosen: number }
  | {
      name: "upgrades"
      heir: Heir
      chosen: UpgradeName | "go"
      /** How often something was too dear. */
      refusals: number
    }
  | {
      name: "gate"
      heir: Heir
      chosen: CandleName | "go"
      /** How often there was one candle too many. */
      refusals: number
    }
  | {
      name: "run"
      run: Run
      isPaused: boolean
      /** The day, if it is the castle of a day. */
      day?: string
    }
  | { name: "ending"; run: Run; part: EndingPart }
  | {
      name: "summary"
      run: Run
      /** The light has reached the heir's pane in the family's window. */
      hasLight: boolean
      /** The upgrades that were closed before this run, and aren't any more. */
      opened: readonly UpgradeName[]
    }
  | {
      name: "chronicle"
      chosen: DeedName
      /** What is new in it. */
      fresh: readonly DeedName[]
    }
  | {
      name: "daily"
      day: string
      /** The run that has just come back from there. */
      run: Run | null
    }
type ScreenName = Screen["name"]
/** An heir or a card by its number, or something else by its name. */
type Choice = number | UpgradeName | CandleName | DeedName | "go"

export type Game = Readonly<{
  legacy: Legacy
  readonly screen: Screen
  /** Whether the screen has been seen for long enough to take presses. */
  readonly isSettled: boolean
  step: (buttons: Buttons) => void
  /** Pauses a run, as nobody is there to play it. */
  goAway: () => void
  /** Turns to a page that the title leads to. */
  open: (page: "daily" | "chronicle") => void
  /** Keeps the gold of a run that is left for good. */
  leave: () => void
  /** Chooses what a mouse points at, if it is on the page and that has settled. */
  choose: (what: Choice) => void
}>

type GameOptions = Readonly<{
  storage: SaveStorage
  seed: number
  /** Which day it is, as in 2031-04-09. */
  today?: () => string
}>

/** Presses don't count until a screen has been seen for this many steps. */
const SETTLE_STEPS: Readonly<Record<ScreenName, number>> = {
  title: 0,
  heirs: 12,
  upgrades: 12,
  gate: 12,
  run: 0,
  ending: 90,
  summary: 40,
  chronicle: 20,
  daily: 20,
}
/** On the last page, for how long the light is on its way, unless it is hurried. */
export const LIGHT_STEPS = 87
/** For how long a run is still shown after its end. */
const FALLEN_STEPS = 110
const WON_STEPS = 260

/** These change how loud it is, and nothing on the title. */
const OF_VOLUME: readonly string[] = ["mute", "louder", "quieter"]

const names = Object.keys(upgrades) as UpgradeName[]

/** Where everything is that can be chosen on the page of upgrades. */
const PLACES = new Map<UpgradeName | "go", { x: number; y: number }>([
  ["go", GO_PLACE],
  ...names.map(
    (name) => [name, placeOfFeather(upgrades[name].feather)] as const,
  ),
])

export const createGame = ({
  storage,
  seed,
  today = () => "2031-04-09",
}: GameOptions): Game => {
  const legacy = loadLegacy(storage, seed)
  const titleNow = (): Screen => ({
    name: "title",
    choices:
      legacy.family.length > 0
        ? ["begin", "daily", "chronicle", "options", "quit"]
        : ["begin", "options", "quit"],
  })
  let screen: Screen = titleNow()
  /** What was done since the chronicle was last shown. */
  let fresh: DeedName[] = []
  let shownSteps = 0
  let held: Buttons = NO_BUTTONS

  const isSettled = () => shownSteps > SETTLE_STEPS[screen.name]
  const show = (next: Screen) => {
    screen = next
    shownSteps = 0
  }
  /** What the hero has on it is safe from a page that is closed. */
  const save = (run?: Run) =>
    saveLegacy(storage, {
      ...legacy,
      gold: legacy.gold + (run?.gold ?? 0),
    })
  const showHeirs = () =>
    show({ name: "heirs", heirs: drawHeirs(legacy, legacy.deeds), chosen: 0 })

  const setOut = (heir: Heir) => {
    const stats = statsOf(heir, legacy.levels, null, legacy.deeds)
    const random = draw(legacy, 2 ** 32)
    save()
    const run = startRun({
      random,
      heir,
      levels: { ...legacy.levels },
      stats,
      color: startColorOf(legacy),
      candles: legacy.lit,
      deeds: legacy.deeds,
    })
    show({ name: "run", run, isPaused: false })
  }
  /** To the gate, once there is something to choose at it. */
  const leave = (heir: Heir) => {
    if (!hasGate(legacy)) setOut(heir)
    else show({ name: "gate", heir, chosen: "go", refusals: 0 })
  }
  const visit = (day: string) => {
    const { random, heir, levels, candles } = dailyOf(day)
    const run = startRun({
      random,
      heir,
      levels,
      stats: statsOf(heir, levels),
      color: 0,
      candles,
      deeds: legacy.deeds,
    })
    show({ name: "run", run, isPaused: false, day })
  }

  const endVisit = (run: Run, day: string) => {
    endDaily(legacy, day, run)
    fresh.push(...chronicle(legacy, run.deeds.done))
    save()
    show({ name: "daily", day, run })
  }
  const showSummary = (run: Run, opened: readonly UpgradeName[]) =>
    show({ name: "summary", run, hasLight: false, opened })
  /** What opened up in the run that is over. */
  let opened: readonly UpgradeName[] = []
  const end = (run: Run) => {
    const closed = names.filter((name) => !isOpen(legacy, name))
    const part = endingOf(legacy, run)
    endRun(legacy, run)
    if (part) legacy.endings = part
    fresh.push(...chronicle(legacy, run.deeds.done))
    save()
    opened = closed.filter((name) => isOpen(legacy, name))
    if (part) show({ name: "ending", run, part })
    else showSummary(run, opened)
  }
  const showChronicle = () => {
    const chosen = fresh[0] ?? legacy.deeds.at(-1) ?? deedNames[0]
    show({ name: "chronicle", chosen, fresh })
    fresh = []
  }

  const stepScreen = (
    buttons: Buttons,
    isPressed: (key: keyof Buttons) => boolean,
  ) => {
    const isConfirmed =
      isPressed("confirm") || isPressed("jump") || isPressed("attack")
    const right = Number(isPressed("right")) - Number(isPressed("left"))
    const down = Number(isPressed("down")) - Number(isPressed("up"))
    switch (screen.name) {
      case "title": {
        const keys = Object.keys(buttons) as (keyof Buttons)[]
        if (keys.some((key) => isPressed(key) && !OF_VOLUME.includes(key))) {
          showHeirs()
        }
        break
      }
      case "heirs": {
        const { heirs } = screen
        if (isPressed("pause")) {
          show(titleNow())
          break
        }
        screen.chosen = (screen.chosen + right + heirs.length) % heirs.length
        if (isConfirmed) {
          const heir = heirs[screen.chosen]
          show({ name: "upgrades", heir, chosen: "go", refusals: 0 })
        }
        break
      }
      case "upgrades":
        if (right || down) {
          screen.chosen = nextPlace(
            PLACES,
            screen.chosen,
            right,
            right ? 0 : down,
          )
        }
        if (!isConfirmed) break
        if (screen.chosen === "go") leave(screen.heir)
        else if (buy(legacy, screen.chosen)) {
          fresh.push(...chronicle(legacy))
          save()
        } else screen.refusals += 1
        break
      case "gate":
        if (isPressed("pause")) {
          show({
            name: "upgrades",
            heir: screen.heir,
            chosen: "go",
            refusals: 0,
          })
          break
        }
        if (right || down) {
          const open: readonly string[] = ["go", ...openCandles(legacy)]
          const places = new Map(
            [...gatePlaces].filter(([name]) => open.includes(name)),
          )
          const { chosen } = screen
          screen.chosen = nextPlace(places, chosen, right, right ? 0 : down)
        }
        if (!isConfirmed) break
        if (screen.chosen === "go") setOut(screen.heir)
        else if (toggleCandle(legacy, screen.chosen)) save()
        else screen.refusals += 1
        break
      case "run": {
        const { run, day } = screen
        if (isPressed("pause")) screen.isPaused = !screen.isPaused
        if (screen.isPaused) break
        // On cards, the key for a yes is good as well.
        stepRun(
          run,
          run.finds.offer && buttons.confirm
            ? { ...buttons, jump: true }
            : buttons,
        )
        if (!day && run.events.some(({ type }) => type === "room")) save(run)
        const lastSteps = run.ending === "won" ? WON_STEPS : FALLEN_STEPS
        if (run.endingSteps < lastSteps) break
        if (day) endVisit(run, day)
        else end(run)
        break
      }
      case "ending":
        if (isConfirmed) showSummary(screen.run, opened)
        break
      case "summary":
        if (screen.hasLight && isConfirmed) {
          if (fresh.length > 0) showChronicle()
          else showHeirs()
        } else if (isConfirmed || shownSteps >= LIGHT_STEPS) {
          screen.hasLight = true
        }
        break
      case "chronicle":
        if (right || down) {
          const { chosen } = screen
          screen.chosen = nextPlace(deedPlaces, chosen, right, right ? 0 : down)
        }
        // From news one goes on, and from a visit back.
        if (isPressed("pause")) show(titleNow())
        else if (isConfirmed && screen.fresh.length > 0) showHeirs()
        else if (isConfirmed) show(titleNow())
        break
      case "daily":
        if (isPressed("pause")) {
          if (fresh.length > 0) showChronicle()
          else show(titleNow())
        } else if (isConfirmed) visit(screen.day)
        break
    }
  }

  return {
    legacy,
    get screen() {
      return screen
    },
    get isSettled() {
      return isSettled()
    },
    step(buttons) {
      const before = held
      held = buttons
      shownSteps += 1
      const takesPresses = isSettled()
      stepScreen(buttons, (key) => takesPresses && buttons[key] && !before[key])
    },
    open(page) {
      if (screen.name !== "title") return
      if (page === "chronicle") showChronicle()
      else show({ name: "daily", day: today(), run: null })
    },
    goAway() {
      if (screen.name === "run") screen.isPaused = true
    },
    leave() {
      // What is found in the castle of the day only counts at its end.
      if (screen.name === "run" && !screen.day) save(screen.run)
    },
    choose(what) {
      if (!isSettled()) return
      if (typeof what === "number") {
        if (screen.name === "heirs" && what in screen.heirs) {
          screen.chosen = what
        }
        const offer = screen.name === "run" ? screen.run.finds.offer : null
        // The one after the last card is what there is instead of them.
        if (offer && what <= offer.cards.length) offer.chosen = what
        return
      }
      if (screen.name === "upgrades" && (what === "go" || what in upgrades)) {
        screen.chosen = what as UpgradeName | "go"
      } else if (screen.name === "gate") {
        const open: readonly string[] = ["go", ...openCandles(legacy)]
        if (open.includes(what)) screen.chosen = what as CandleName | "go"
      } else if (
        screen.name === "chronicle" &&
        deedPlaces.has(what as DeedName)
      ) {
        screen.chosen = what as DeedName
      }
    },
  }
}
