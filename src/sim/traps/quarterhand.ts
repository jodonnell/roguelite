import type { Box } from "@/src/sim/body"
import { around, middleOf, type Trap, type TrapKind, turnTo } from "./trap"

const IDLE_STEPS = 44
const WINDUP_STEPS = 50
const HASTE_STEPS = 22
const REST_STEPS = 8
const SWEEP_STEPS = 13
/** What it goes on by with each tick. */
export const TICK = Math.PI / 4
/** The hand hurts from here on, as a part of its length: the hub doesn't. */
export const FROM = 0.24
export const HALF = 17
const APART = 30
/** The part of it that a weapon can knock back. */
const HANDLE_FROM = 0.5
const HANDLE_HALF = 24
/** The hand ends this far inside of its place. */
const EDGE = 20

export const reachOf = ({ box }: Pick<Trap, "box">) =>
  Math.min(box.right - box.left, box.bottom - box.top) / 2 - EDGE

/** A point on the hand, as far out as this. `at` is its angle from the right. */
const onHand = ({ box, at }: Trap, far: number) => ({
  x: middleOf(box) + Math.cos(at) * far,
  y: (box.top + box.bottom) / 2 + Math.sin(at) * far,
})

const handleOf = (trap: Trap): Box => {
  const reach = reachOf(trap)
  const a = onHand(trap, reach * HANDLE_FROM)
  const b = onHand(trap, reach)
  return {
    left: Math.min(a.x, b.x) - HANDLE_HALF,
    right: Math.max(a.x, b.x) + HANDLE_HALF,
    top: Math.min(a.y, b.y) - HANDLE_HALF,
    bottom: Math.max(a.y, b.y) + HANDLE_HALF,
  }
}

/** An even way from 0 to 1 that begins and ends softly. */
const ease = (part: number) => part * part * (3 - 2 * part)

/**
 * The hand of a clock as large as a wall. It goes on by an eighth with each tick, and
 * where it is going to sweep is seen before. A blow sends it back the other way.
 */
export const quarterhand: TrapKind = {
  name: "Quarter Hand",
  damage: 14,
  foeDamage: 26,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps } = trap
    switch (mood) {
      case "idle":
        if (moodSteps === 1) trap.goal = trap.at
        if (moodSteps >= IDLE_STEPS) turnTo(trap, run, "windup")
        break
      case "windup":
        if (moodSteps >= WINDUP_STEPS) turnTo(trap, run, "strike")
        break
      case "strike":
        trap.at = trap.goal + trap.way * TICK * ease(moodSteps / SWEEP_STEPS)
        if (moodSteps < SWEEP_STEPS) break
        trap.goal = trap.at
        turnTo(trap, run, "rest")
        break
      case "rest":
        if (moodSteps >= REST_STEPS) turnTo(trap, run, "idle")
        break
    }
  },
  harms(trap) {
    const found: Box[] = []
    const reach = reachOf(trap)
    for (let far = reach - HALF; far > reach * FROM; far -= APART) {
      const { x, y } = onHand(trap, far)
      found.push(around(x, y, HALF))
    }
    return found
  },
  handles: (trap) => (trap.mood === "strike" ? [] : [handleOf(trap)]),
  onBlow(trap, run, { direction, isPlunge }) {
    // Away from who hits it: a plunge knocks it down, and a swing on ahead.
    const push = isPlunge ? Math.cos(trap.at) : -Math.sin(trap.at) * direction
    trap.way = push < 0 ? -1 : 1
    trap.goal = trap.at
    turnTo(trap, run, "windup", WINDUP_STEPS - HASTE_STEPS)
    return true
  },
}
