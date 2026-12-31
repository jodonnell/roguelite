import { drawHeirs, type Heir, statsOf } from "@/src/sim/heirs"
import { buy, endRun, type Legacy, startColorOf } from "@/src/sim/legacy"
import { draw } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { type Buttons, NO_BUTTONS } from "./buttons"
import { loadLegacy, type SaveStorage, saveLegacy } from "./save"

/** What is shown now, and what is chosen on it. */
export type Screen =
  | { name: "heirs"; heirs: readonly Heir[]; chosen: number }
  | { name: "upgrades"; heir: Heir; chosen: UpgradeName | "go" }
  | { name: "run"; run: Run; isPaused: boolean }
  | { name: "summary"; run: Run }
type ScreenName = Screen["name"]

export type Game = Readonly<{
  legacy: Legacy
  readonly screen: Screen
  /** Whether the screen has been seen for long enough to take presses. */
  readonly isSettled: boolean
  step: (buttons: Buttons) => void
}>

type GameOptions = Readonly<{ storage: SaveStorage; seed: number }>

/** Presses don't count until a screen has been seen for this many steps. */
const SETTLE_STEPS: Readonly<Record<ScreenName, number>> = {
  heirs: 12,
  upgrades: 12,
  run: 0,
  summary: 40,
}
/** For how long a run is still shown after its end. */
const FALLEN_STEPS = 110
const WON_STEPS = 260

/** Where the way into the castle is on the page of upgrades. */
export const GO_PLACE = { x: 50, y: 97 }

const placeOf = (chosen: UpgradeName | "go") =>
  chosen === "go" ? GO_PLACE : upgrades[chosen].page

/** The nearest thing on the page this way, or the same if there is none. */
const nextOnPage = (from: UpgradeName | "go", right: number, down: number) => {
  const start = placeOf(from)
  let best = { to: from, far: Infinity }
  for (const to of [
    "go",
    ...(Object.keys(upgrades) as UpgradeName[]),
  ] as const) {
    const x = placeOf(to).x - start.x
    const y = placeOf(to).y - start.y
    const along = x * right + y * down
    const aside = Math.abs(x * down) + Math.abs(y * right)
    // Straight on is better than nearer, but aside.
    const far = along + 2 * aside
    if (to !== from && along > 0 && far < best.far) best = { to, far }
  }
  return best.to
}

export const createGame = ({ storage, seed }: GameOptions): Game => {
  const legacy = loadLegacy(storage, seed)
  let screen: Screen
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
    show({ name: "heirs", heirs: drawHeirs(legacy), chosen: 0 })

  const setOut = (heir: Heir) => {
    const stats = statsOf(heir, legacy.levels)
    const random = draw(legacy, 2 ** 32)
    save()
    const run = startRun({ random, heir, stats, color: startColorOf(legacy) })
    show({ name: "run", run, isPaused: false })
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
      case "heirs": {
        const { heirs } = screen
        screen.chosen = (screen.chosen + right + heirs.length) % heirs.length
        if (isConfirmed) {
          const heir = heirs[screen.chosen]
          show({ name: "upgrades", heir, chosen: "go" })
        }
        break
      }
      case "upgrades":
        if (right || down) {
          screen.chosen = nextOnPage(screen.chosen, right, right ? 0 : down)
        }
        if (!isConfirmed) break
        if (screen.chosen === "go") setOut(screen.heir)
        else if (buy(legacy, screen.chosen)) save()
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
        endRun(legacy, run)
        save()
        show({ name: "summary", run })
        break
      }
      case "summary":
        if (isConfirmed) showHeirs()
        break
    }
  }

  showHeirs()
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
  }
}
