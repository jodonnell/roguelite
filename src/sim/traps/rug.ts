import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  around,
  farOf,
  isInside,
  tell,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

/** For so long one can walk on it before it has had enough. */
const PATIENCE_STEPS = 70
const WINDUP_STEPS = 52
const HASTE_STEPS = 40
/** For how long it stays rolled up at the other end. */
const REST_STEPS = 110
const SPEED = 9
/** How thick the roll is at first, and with all of the rug on it. */
export const THIN = 26
export const THICK = 56
/** Whatever was swept under it, and in how many heaps. */
const SWEPT = 110
const HEAPS = 5
/** The chest at its end, which is only painted. */
const DECOY = { half: 48, high: 38 }

const wayAcross = ({ box }: Trap) => box.right - box.left - 2 * THICK

const rollOf = ({ box, at, way }: Trap) => {
  const thick = THIN + (THICK - THIN) * at
  const across = THICK + at * (box.right - box.left - 2 * THICK)
  return {
    x: way > 0 ? box.left + across : box.right - across,
    y: box.bottom - thick,
    thick,
  }
}

const decoyOf = (trap: Trap): Box => {
  const { x, y } = farOf(trap)
  return around(x, y + CELL / 2 - DECOY.high, DECOY.half, DECOY.high)
}

/** What `count` is while it rolls out again. */
const OUT = -1
const isRollingOut = ({ count }: Trap) => count === OUT

/** It begins at the end that is farther from here. */
const startFrom = (trap: Trap, x: number) => {
  const { left, right } = trap.box
  trap.way = x - left > right - x ? 1 : -1
  trap.count = 0
}

/** The gold comes to light where the roll has just passed. */
const uncover = (trap: Trap, run: Run) => {
  const { at, wasAt, isSpent } = trap
  if (isSpent) return
  for (let heap = 1; heap <= HEAPS; heap += 1) {
    const place = heap / (HEAPS + 1)
    if (wasAt >= place || at < place) continue
    const { x } = rollOf(trap)
    scatterGold(run, SWEPT / HEAPS, x, trap.box.bottom - 10)
    tell(trap, run, "prize", { x, y: trap.box.bottom })
  }
}

/**
 * A long rug that can't stand feet. It rolls itself up from the far end, over
 * whoever is on it, and after a while it rolls out again. All that was ever swept
 * under it lies there meanwhile. `goal` is 1 once its painted chest has been hit.
 */
export const rug: TrapKind = {
  name: "Ruckus Rug",
  damage: 13,
  foeDamage: 24,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps, box, at } = trap
    const { hero } = run
    const isOn = hero.isGrounded && isInside(run, box) && hero.y === box.bottom
    switch (mood) {
      case "idle":
        // It counts only while it lies flat, and forgives slowly.
        trap.count = Math.max(0, trap.count + (isOn ? 1 : -1))
        if (trap.count < PATIENCE_STEPS) break
        startFrom(trap, hero.x)
        turnTo(trap, run, "windup")
        break
      case "windup":
        if (moodSteps >= WINDUP_STEPS)
          turnTo(trap, run, "strike", 0, rollOf(trap))
        break
      case "strike": {
        // It rolls up first, and then out again.
        const step = SPEED / wayAcross(trap)
        trap.at = isRollingOut(trap)
          ? Math.max(0, at - step)
          : Math.min(1, at + step)
        if (!isRollingOut(trap)) uncover(trap, run)
        if (trap.at === 1) {
          trap.isSpent = true
          turnTo(trap, run, "rest")
        }
        if (trap.at === 0) {
          trap.count = 0
          turnTo(trap, run, "idle")
        }
        break
      }
      case "rest":
        if (moodSteps < REST_STEPS) break
        trap.count = OUT
        turnTo(trap, run, "windup")
        break
    }
  },
  harms(trap) {
    const { x, y, thick } = rollOf(trap)
    return [around(x, y, thick)]
  },
  handles: (trap) => (trap.plan.far && trap.goal === 0 ? [decoyOf(trap)] : []),
  onBlow(trap, run) {
    trap.goal = 1
    if (trap.mood !== "idle") return true
    startFrom(trap, run.hero.x)
    turnTo(trap, run, "windup", WINDUP_STEPS - HASTE_STEPS)
    return true
  },
}
