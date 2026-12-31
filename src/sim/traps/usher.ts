import type { Box } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import {
  around,
  farOf,
  isInside,
  middleOf,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

/** For so long one may stand about below it. Whoever goes on is soon forgiven. */
const PATIENCE_STEPS = 20
const FORGIVES = 3
/** Slower than this, one isn't going anywhere. */
const DAWDLE = 1.5
const WINDUP_STEPS = 34
const HASTE_STEPS = 18
const FALL_STEPS = 7
const STRIKE_STEPS = 12
/** For so long the hand lies there, and then it takes this long to go up. */
const LIES_STEPS = 34
const RISE_STEPS = 24
/** The glove is as wide as its place, but for its seams, and so high. */
const SEAM = 8
export const GLOVE_HIGH = 92
export const ARM_HALF = 30
const TASSEL = { half: 30, high: 46 }

const isDawdling = ({ hero }: Run) =>
  Math.abs(hero.vx) < DAWDLE && Math.abs(hero.vy) < DAWDLE

/** Where the finger tips are, when it has come down so far. */
export const tipsOf = ({ box }: Pick<Trap, "box">, at: number) =>
  box.top + GLOVE_HIGH + at * (box.bottom - box.top - GLOVE_HIGH)

const tasselOf = (trap: Trap): Box => {
  const { x, y } = farOf(trap)
  return around(x, y, TASSEL.half, TASSEL.high)
}

/**
 * A great white glove that holds the way open for everybody, and can't bear dawdlers.
 * It comes down only on who stands still below it, or turns there. A blow on its
 * tassel has it come down at once, whoever is there.
 */
export const usher: TrapKind = {
  name: "White-Gloved Usher",
  damage: 14,
  foeDamage: 30,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps } = trap
    switch (mood) {
      case "idle": {
        const isSlow = isInside(run, trap.box) && isDawdling(run)
        trap.count = isSlow
          ? trap.count + 1
          : Math.max(0, trap.count - FORGIVES)
        if (trap.count >= PATIENCE_STEPS) turnTo(trap, run, "windup")
        break
      }
      case "windup":
        if (moodSteps < WINDUP_STEPS) break
        turnTo(trap, run, "strike", 0, {
          x: middleOf(trap.box),
          y: trap.box.bottom,
        })
        break
      case "strike":
        trap.at = Math.min(1, moodSteps / FALL_STEPS)
        if (moodSteps >= STRIKE_STEPS) turnTo(trap, run, "rest")
        break
      case "rest":
        trap.count = 0
        trap.at = Math.min(1, 1 - (moodSteps - LIES_STEPS) / RISE_STEPS)
        if (moodSteps < LIES_STEPS + RISE_STEPS) break
        trap.at = 0
        turnTo(trap, run, "idle")
        break
    }
  },
  harms(trap) {
    const { box, at } = trap
    const tips = tipsOf(trap, at)
    const x = middleOf(box)
    const top = tips - GLOVE_HIGH
    return [
      { left: box.left + SEAM, right: box.right - SEAM, top, bottom: tips },
      { left: x - ARM_HALF, right: x + ARM_HALF, top: box.top, bottom: top },
    ]
  },
  handles: (trap) => (trap.plan.far ? [tasselOf(trap)] : []),
  onBlow(trap, run) {
    const from = WINDUP_STEPS - HASTE_STEPS
    const isComing = trap.mood === "windup" && trap.moodSteps >= from
    if (trap.mood === "strike" || trap.mood === "rest" || isComing) return true
    turnTo(trap, run, "windup", from)
    return true
  },
}
