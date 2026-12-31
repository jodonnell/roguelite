import { clamp } from "@/src/sim/between"
import type { Box } from "@/src/sim/body"
import { isAtTrick } from "@/src/sim/champions/champion"
import type { Run } from "@/src/sim/state"
import { around, isInside, type Trap, type TrapKind, turnTo } from "./trap"

const IDLE_STEPS = 84
const WINDUP_STEPS = 54
const REST_STEPS = 46
/** For how long it lies about after a blow. */
const DAZED_STEPS = 210
const STRIKE_STEPS = 20
/** How fast it follows the hero up and down, before it takes aim. */
const FOLLOWS = 6
/** Half of the quill as it flies, and half of it as it hangs in the margin. */
const NIB = { half: 78, high: 20 }
const HANGS = { half: 34, high: 62 }

const marginOf = ({ box, way }: Trap) =>
  way > 0 ? box.left + NIB.half : box.right - NIB.half

/** Where it is now. `at` is how far it has come across, from 0 to 1. */
const placeOf = (trap: Trap) => {
  const { box, at, way, goal } = trap
  const wide = box.right - box.left - 2 * NIB.half
  return { x: marginOf(trap) + way * at * wide, y: goal }
}

/** As far up and down as it gets, so that all of it stays on its page. */
const aimAt = ({ box }: Trap, y: number) =>
  clamp(y, box.top + HANGS.high, box.bottom - HANGS.high)

/**
 * Whether there is enough to look out for: a champion at its trick, or two foes at
 * something together. It stands in the largest company of all, and lets them finish.
 */
const isBusy = ({ rooms, at }: Run) =>
  rooms[at].foes.some((foe) => isAtTrick(foe) || foe.bond)

/**
 * A quill that finds mistakes. It hangs in the margin at the height of the hero,
 * underlines him in red, and strikes the whole line out. Foes are mistakes too.
 */
export const proofreader: TrapKind = {
  name: "Proofreader",
  damage: 14,
  foeDamage: 26,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps, box } = trap
    const { hero } = run
    switch (mood) {
      case "idle": {
        if (trap.goal === 0) trap.goal = (box.top + box.bottom) / 2
        const y = aimAt(trap, hero.y - hero.height / 2)
        trap.goal += clamp(y - trap.goal, -FOLLOWS, FOLLOWS)
        // It reads only what is on its page.
        if (moodSteps >= IDLE_STEPS && isInside(run, box) && !isBusy(run)) {
          turnTo(trap, run, "windup", 0, placeOf(trap))
        }
        break
      }
      case "windup":
        if (moodSteps >= WINDUP_STEPS)
          turnTo(trap, run, "strike", 0, placeOf(trap))
        break
      case "strike":
        trap.at = moodSteps / STRIKE_STEPS
        if (moodSteps < STRIKE_STEPS) break
        // It is at home in the other margin now.
        trap.way = trap.way > 0 ? -1 : 1
        trap.at = trap.wasAt = 0
        trap.count = REST_STEPS
        turnTo(trap, run, "rest")
        break
      case "rest":
        if (moodSteps >= trap.count) turnTo(trap, run, "idle")
        break
    }
  },
  harms(trap) {
    const { x, y } = placeOf(trap)
    return [around(x, y, NIB.half, NIB.high)]
  },
  handles(trap): Box[] {
    if (trap.mood === "strike") return []
    const { x, y } = placeOf(trap)
    return [around(x, y, HANGS.half, HANGS.high)]
  },
  onBlow(trap, run) {
    trap.count = DAZED_STEPS
    turnTo(trap, run, "rest")
    return true
  },
}
