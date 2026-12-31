import { clamp } from "@/src/sim/between"
import type { Box } from "@/src/sim/body"
import {
  around,
  isInside,
  middleOf,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

/** For how long its light only wanders about. */
const IDLE_STEPS = 110
const WINDUP_STEPS = 50
const STRIKE_STEPS = 30
const REST_STEPS = 56
/** It follows more slowly than any hero runs. */
const FOLLOWS = 4.2
/** How wide the light is where it burns, and how far apart its boxes are. */
export const HALF = 30
const APART = 44
/** The spot stays this far inside of its place. */
const EDGE = HALF + 4
const GLASS = 62
/** The beam begins this far below the middle of the glass. */
const BELOW = 80

export const glassOf = ({ box }: Pick<Trap, "box">) => ({
  x: middleOf(box),
  y: box.top + GLASS,
})

/**
 * A lens on a long arm that gathers the light of the window. Its spot creeps after the
 * hero, stops, and burns all along the beam. A blow on the lens tips it over, so that
 * it burns on the other side. `at` is where the spot is, from the middle.
 */
export const lens: TrapKind = {
  name: "Burning Glass",
  damage: 12,
  foeDamage: 22,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps, box } = trap
    const most = (box.right - box.left) / 2 - EDGE
    switch (mood) {
      case "idle": {
        const wish = isInside(run, box) ? run.hero.x - middleOf(box) : 0
        trap.at += clamp(wish - trap.at, -FOLLOWS, FOLLOWS)
        trap.at = clamp(trap.at, -most, most)
        if (moodSteps >= IDLE_STEPS) turnTo(trap, run, "windup")
        break
      }
      case "windup":
        if (moodSteps >= WINDUP_STEPS) {
          const x = middleOf(box) + trap.at
          turnTo(trap, run, "strike", 0, { x, y: box.bottom })
        }
        break
      case "strike":
        if (moodSteps >= STRIKE_STEPS) turnTo(trap, run, "rest")
        break
      case "rest":
        if (moodSteps >= REST_STEPS) turnTo(trap, run, "idle")
        break
    }
  },
  harms(trap) {
    const from = glassOf(trap)
    const down = trap.box.bottom - from.y
    const found: Box[] = []
    for (let y = down - APART / 2; y > BELOW; y -= APART) {
      const x = from.x + (trap.at * y) / down
      found.push(around(x, from.y + y, HALF, APART / 2))
    }
    return found
  },
  handles(trap) {
    const { x, y } = glassOf(trap)
    return [around(x, y, GLASS)]
  },
  onBlow(trap, run) {
    trap.at = -trap.at
    if (trap.mood !== "strike") turnTo(trap, run, "windup", WINDUP_STEPS / 2)
    return true
  },
}
