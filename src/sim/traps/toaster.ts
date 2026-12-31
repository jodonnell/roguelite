import type { Box } from "@/src/sim/body"
import { around, middleOf, type Trap, type TrapKind, turnTo } from "./trap"

const IDLE_STEPS = 84
const WINDUP_STEPS = 66
const HASTE_STEPS = 24
const REST_STEPS = 24
/** How it throws its toast, and how big that is. */
const THROW = 18.8
const GRAVITY = 0.78
const FLIGHT_STEPS = Math.floor((2 * THROW) / GRAVITY)
const TOAST_HALF = 62
const TOAST_HIGH = 66
/** The lever stands up beside it. */
const LEVER = { away: 24, half: 20, high: 36 }

const leverOf = ({ box, way }: Trap): Box => {
  const x = way > 0 ? box.right + LEVER.away : box.left - LEVER.away
  return around(x, box.bottom - LEVER.high, LEVER.half, LEVER.high)
}

/**
 * It is sunk into the floor, glows, ticks, and throws two slices of hot toast as
 * high as a hero jumps. A blow on its lever has it ready in a moment.
 */
export const toaster: TrapKind = {
  name: "Early Toaster",
  damage: 12,
  foeDamage: 20,
  windup: WINDUP_STEPS,
  tosses: 15,
  act(trap, run) {
    const { mood, moodSteps } = trap
    switch (mood) {
      case "idle":
        if (moodSteps >= IDLE_STEPS) turnTo(trap, run, "windup")
        break
      case "windup":
        if (moodSteps >= WINDUP_STEPS) {
          const x = middleOf(trap.box)
          turnTo(trap, run, "strike", 0, { x, y: trap.box.bottom })
        }
        break
      case "strike":
        trap.at = moodSteps * (THROW - (GRAVITY * moodSteps) / 2)
        if (moodSteps < FLIGHT_STEPS) break
        trap.at = 0
        turnTo(trap, run, "rest")
        break
      case "rest":
        if (moodSteps >= REST_STEPS) turnTo(trap, run, "idle")
        break
    }
  },
  harms({ box, at }) {
    const bottom = box.bottom - Math.max(0, at)
    const half = TOAST_HIGH / 2
    return [around(middleOf(box), bottom - half, TOAST_HALF, half)]
  },
  handles: (trap) => [leverOf(trap)],
  onBlow(trap, run) {
    const from = WINDUP_STEPS - HASTE_STEPS
    if (trap.mood === "strike") return true
    if (trap.mood === "windup" && trap.moodSteps >= from) return true
    turnTo(trap, run, "windup", from)
    return true
  },
}
