import { cosOf, sinOf } from "@/src/sim/angles"
import type { Box } from "@/src/sim/body"
import {
  around,
  isInside,
  middleOf,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

const WINDUP_STEPS = 44
/** What is left of the wind-up when it is hit. */
const HASTE_STEPS = 16
const SNAP_STEPS = 9
const SHUT_STEPS = 46
const OPEN_STEPS = 26
/** It holds still for a moment before it can be woken again. */
const CALM_STEPS = 12
/** How thick the pages are while they lie flat, and how wide it is when shut. */
const THIN = 26
const SPINE = 26

const pagesOf = ({ box }: Trap): Box => ({ ...box, top: box.bottom - THIN })

/**
 * A book as big as a bed that lies open on the floor. It snaps shut on whoever steps
 * on it, a moment later. A blow snaps it at once: best with a foe on it.
 */
export const snapfolio: TrapKind = {
  name: "Snapfolio",
  damage: 14,
  foeDamage: 24,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps } = trap
    switch (mood) {
      case "idle": {
        trap.at = 0
        const isOn = run.hero.isGrounded && isInside(run, pagesOf(trap))
        if (isOn && moodSteps > CALM_STEPS) turnTo(trap, run, "windup")
        break
      }
      case "windup":
        if (moodSteps >= WINDUP_STEPS) turnTo(trap, run, "strike")
        break
      case "strike":
        trap.at = moodSteps / SNAP_STEPS
        if (moodSteps >= SNAP_STEPS) turnTo(trap, run, "rest")
        break
      case "rest":
        trap.at = Math.min(1, 1 - (moodSteps - SHUT_STEPS) / OPEN_STEPS)
        if (moodSteps >= SHUT_STEPS + OPEN_STEPS) turnTo(trap, run, "idle")
        break
    }
  },
  /** All that is between the two halves as they come up. */
  harms({ box, at }) {
    const reach = (box.right - box.left) / 2
    const angle = (at * Math.PI) / 2
    const half = Math.max(SPINE, cosOf(angle) * reach)
    const high = Math.max(THIN, sinOf(angle) * reach)
    const y = box.bottom - high / 2
    return [around(middleOf(box), y, half, high / 2)]
  },
  handles: (trap) =>
    trap.mood === "idle" || trap.mood === "windup" ? [pagesOf(trap)] : [],
  onBlow(trap, run) {
    // Who stands on it would only hurry its own end.
    if (run.hero.isGrounded && isInside(run, pagesOf(trap))) return false
    const from = WINDUP_STEPS - HASTE_STEPS
    if (trap.mood === "windup" && trap.moodSteps >= from) return true
    turnTo(trap, run, "windup", from)
    return true
  },
}
