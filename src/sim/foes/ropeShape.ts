import { cosOf } from "@/src/sim/angles"
import type { Foe } from "./foe"

/* How the rope of Huffkin and Dame Treble turns, for the rules, the drawing and the bots. */

/** One turn of the rope. A jump takes less than that, whoever jumps. */
export const TURN_STEPS = 58
/** The rope lies on the floor from so long before a turn is full until so long after. */
export const SLAPS = { before: 4, after: 3 }
/** So high its middle gets. */
const ROPE_HIGH = 620

/**
 * Where the rope is: how high its middle is over the floor, and whether it comes down
 * before all that stand there, or goes up behind them. It hurts while it is on the floor.
 */
const ropeAt = (steps: number, turn: number) => {
  const part = steps / turn
  const toFloor = Math.abs(part - Math.round(part)) * turn
  const isEarly = Math.round(part) > part
  const least = (isEarly ? SLAPS.before : SLAPS.after) / turn
  const up = (at: number) => (1 - cosOf(at * 2 * Math.PI)) / 2
  const lifted = (up(toFloor / turn) - up(least)) / (1 - up(least))
  return {
    height: Math.max(0, lifted) * ROPE_HIGH,
    isBefore: part - Math.floor(part) > 0.5,
    /** From 0 to 1: how soon it is on the floor. */
    comes: isEarly ? 1 - toFloor / (turn / 2) : 0,
    isDown: Math.round(part) > 0 && lifted <= 0,
  }
}
/** The same for the two as they are now. `aimY` of his is how long a turn takes. */
export const ropeOf = ({ mood, moodSteps, aimY }: Foe, alpha = 0) =>
  ropeAt(mood === "strike" ? moodSteps + alpha : 0, aimY || TURN_STEPS)
