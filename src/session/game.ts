import { FIRST_HEIR, FIRST_UPGRADE } from "@/src/sim/firstCastle"
import { drawHeirs, type Heir, statsOf } from "@/src/sim/heirs"
import {
  affordable,
  buy,
  endRun,
  isOpen,
  leftOf,
  type Legacy,
  startColorOf,
} from "@/src/sim/legacy"
import { draw } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { isSwept, SWEEP } from "@/src/sim/sweep"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { type Buttons, NO_BUTTONS } from "./buttons"
import { GO_PLACE, nextPlace, placeOfFeather } from "./feathers"
import { OPENING } from "./opening"
import { loadLegacy, type SaveStorage, saveLegacy } from "./save"

/** What is shown now, and what is chosen on it. */
export type Screen =
  | { name: "title" }
  /**
   * What happened to the castle, and for how many steps it was told. The run that
   * comes next is there already, so that its first room can be painted meanwhile.
   */
  | { name: "opening"; steps: number; next: Run }
  | { name: "heirs"; heirs: readonly Heir[]; chosen: number }
  | {
      name: "upgrades"
      heir: Heir
      chosen: UpgradeName | "go"
      /** How often something was too dear. */
      refusals: number
    }
  | {
      name: "run"
      run: Run
      isPaused: boolean
      /** What was paid for since the last run. */
      bought: readonly UpgradeName[]
    }
  | {
      name: "summary"
      run: Run
      /** The light has reached the heir's pane in the family's window. */
      hasLight: boolean
      /** The upgrades that were closed before this run, and aren't any more. */
      opened: readonly UpgradeName[]
    }
type ScreenName = Screen["name"]
/** An heir or a card by its number, an upgrade, or the way into the castle. */
type Choice = number | UpgradeName | "go"

export type Game = Readonly<{
  legacy: Legacy
  readonly screen: Screen
  /** Whether the screen has been seen for long enough to take presses. */
  readonly isSettled: boolean
  step: (buttons: Buttons) => void
  /** Pauses a run, as nobody is there to play it. */
  goAway: () => void
  /** Keeps the gold of a run that is left for good. */
  leave: () => void
  /** Chooses what a mouse points at, if it is on the page and that has settled. */
  choose: (what: Choice) => void
}>

type GameOptions = Readonly<{ storage: SaveStorage; seed: number }>

/** Presses don't count until a screen has been seen for this many steps. */
const SETTLE_STEPS: Readonly<Record<ScreenName, number>> = {
  title: 0,
  opening: 12,
  heirs: 12,
  upgrades: 12,
  run: 0,
  summary: 40,
}
/** On the last page, for how long the light is on its way, unless it is hurried. */
export const LIGHT_STEPS = 87
/** For how long a run is still shown after its end. */
const FALLEN_STEPS = 110
const WON_STEPS = 260

/** These change how loud it is, and nothing on the title. */
const OF_VOLUME: readonly string[] = ["mute", "louder", "quieter"]

const names = Object.keys(upgrades) as UpgradeName[]

/** The upgrade that a family is led to, until it has one. */
const firstOf = (legacy: Legacy) =>
  legacy.bosses === 0 &&
  Object.keys(legacy.levels).length === 0 &&
  affordable(legacy).includes(FIRST_UPGRADE)
    ? FIRST_UPGRADE
    : null

/** Where everything is that can be chosen on the page of upgrades. */
const PLACES = new Map<UpgradeName | "go", { x: number; y: number }>([
  ["go", GO_PLACE],
  ...names.map(
    (name) => [name, placeOfFeather(upgrades[name].feather)] as const,
  ),
])

export const createGame = ({ storage, seed }: GameOptions): Game => {
  const legacy = loadLegacy(storage, seed)
  let screen: Screen = { name: "title" }
  let shownSteps = 0
  let held: Buttons = NO_BUTTONS
  let bought: UpgradeName[] = []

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
    show({
      name: "heirs",
      heirs: drawHeirs(legacy, legacy.family.length),
      chosen: 0,
    })

  const nextRun = (heir: Heir) => {
    const stats = statsOf(heir, legacy.levels)
    const random = draw(legacy, 2 ** 32)
    save()
    return startRun({
      random,
      heir,
      levels: { ...legacy.levels },
      stats,
      color: startColorOf(legacy),
      gone: legacy.family.length,
      left: leftOf(legacy),
    })
  }
  const setOut = (run: Run) => {
    show({ name: "run", run, isPaused: false, bought })
    bought = []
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
          // The first of the family is chosen by where it stood.
          if (legacy.family.length > 0) showHeirs()
          else if (legacy.hasHeard) setOut(nextRun(FIRST_HEIR))
          else {
            legacy.hasHeard = true
            save()
            show({ name: "opening", steps: 0, next: nextRun(FIRST_HEIR) })
          }
        }
        break
      }
      case "opening": {
        const keys = Object.keys(buttons) as (keyof Buttons)[]
        const isSkipped = keys.some(
          (key) => isPressed(key) && !OF_VOLUME.includes(key),
        )
        screen.steps += 1
        if (isSkipped || screen.steps >= OPENING.ends) setOut(screen.next)
        break
      }
      case "heirs": {
        const { heirs } = screen
        screen.chosen = (screen.chosen + right + heirs.length) % heirs.length
        if (isConfirmed) {
          const heir = heirs[screen.chosen]
          const chosen = firstOf(legacy) ?? "go"
          show({ name: "upgrades", heir, chosen, refusals: 0 })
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
        if (screen.chosen === "go") setOut(nextRun(screen.heir))
        else {
          const isFirst = screen.chosen === firstOf(legacy)
          if (buy(legacy, screen.chosen)) {
            bought = [...new Set([...bought, screen.chosen])]
            if (isFirst) screen.chosen = "go"
            save()
          } else screen.refusals += 1
        }
        break
      case "run": {
        const { run } = screen
        if (isPressed("pause")) screen.isPaused = !screen.isPaused
        if (screen.isPaused) break
        // On cards, the key for a yes is good as well.
        stepRun(
          run,
          run.finds.offer && buttons.confirm
            ? { ...buttons, jump: true }
            : buttons,
        )
        if (run.events.some(({ type }) => type === "room")) save(run)
        const lastSteps = run.ending === "won" ? WON_STEPS : FALLEN_STEPS
        if (run.endingSteps < lastSteps) break
        // Nobody has to wait until the first has been swept out.
        if (isSwept(run) && run.endingSteps < SWEEP.ends && !isConfirmed) break
        const closed = names.filter((name) => !isOpen(legacy, name))
        endRun(legacy, run)
        save()
        const opened = closed.filter((name) => isOpen(legacy, name))
        show({ name: "summary", run, hasLight: false, opened })
        break
      }
      case "summary":
        if (screen.hasLight && isConfirmed) showHeirs()
        else if (isConfirmed || shownSteps >= LIGHT_STEPS) {
          screen.hasLight = true
        }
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
    goAway() {
      if (screen.name === "run") screen.isPaused = true
    },
    leave() {
      if (screen.name === "run") save(screen.run)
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
      } else if (screen.name === "upgrades") screen.chosen = what
    },
  }
}
