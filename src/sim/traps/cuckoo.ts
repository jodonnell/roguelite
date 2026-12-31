import { clamp } from "@/src/sim/between"
import type { Box } from "@/src/sim/body"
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

/** It is midnight after so many jumps. */
export const MIDNIGHT = 4
const WINDUP_STEPS = 46
const REST_STEPS = 24
/** How far the bird flies in a step, and how large it is. */
const FLIES = 34
export const BIRD = { half: 46, high: 40 }
/** The middle of the bird is this far over the floor that it sweeps. */
const OVER_FLOOR = 58
/** How fast its house climbs to where the hero is. */
const CLIMBS = 7
const WEIGHTS = { half: 36, high: 60 }

const isJump = ({ type }: Run["events"][number]) =>
  type === "jump" || type === "airJump"

const wayAcross = ({ box }: Trap) => box.right - box.left - 2 * BIRD.half

/** The middle of the bird, when it is so far on its way from 0 to 1. */
export const birdAt = (trap: Trap, at: number) => {
  const { box, way, goal } = trap
  const far = BIRD.half + at * wayAcross(trap)
  return {
    x: way > 0 ? box.left + far : box.right - far,
    y: goal - OVER_FLOOR,
  }
}

const count = (trap: Trap, run: Run, more: number) => {
  if (more === 0) return
  trap.count = Math.min(MIDNIGHT, trap.count + more)
  tell(trap, run, "tick", birdAt(trap, 0))
  if (trap.count === MIDNIGHT) turnTo(trap, run, "windup", 0, birdAt(trap, 0))
}

/** The floors that it can sweep without leaving its place. */
const levelIn = ({ box }: Trap, y: number) =>
  clamp(y, box.top + OVER_FLOOR + BIRD.high, box.bottom)

/**
 * A clock without hands, that counts jumps instead of hours. At the fourth, its bird
 * sweeps the floor that this jump began on, from wall to wall: whoever has jumped onto
 * another is above such things. `goal` is that floor, and its house climbs along.
 */
export const cuckoo: TrapKind = {
  name: "Fourth Cuckoo",
  damage: 13,
  foeDamage: 28,
  windup: WINDUP_STEPS,
  act(trap, run) {
    const { mood, moodSteps, box } = trap
    const { hero, events } = run
    if (trap.goal === 0) trap.goal = box.bottom
    switch (mood) {
      case "idle": {
        if (!isInside(run, box)) break
        const jump = events.find(isJump)
        // Whoever jumps in the air does so over the floor that it came from.
        if (jump?.type === "jump") trap.goal = levelIn(trap, jump.y)
        else if (hero.isGrounded) {
          const wish = levelIn(trap, hero.y)
          trap.goal += clamp(wish - trap.goal, -CLIMBS, CLIMBS)
        }
        count(trap, run, jump ? 1 : 0)
        break
      }
      case "windup":
        if (moodSteps < WINDUP_STEPS) break
        trap.at = trap.wasAt = 0
        turnTo(trap, run, "strike", 0, birdAt(trap, 0))
        break
      case "strike":
        trap.at = Math.min(1, trap.at + FLIES / wayAcross(trap))
        if (trap.at === 1) turnTo(trap, run, "rest", 0, birdAt(trap, 1))
        break
      case "rest":
        if (moodSteps < REST_STEPS) break
        trap.at = trap.wasAt = 0
        trap.count = 0
        turnTo(trap, run, "idle", 0, birdAt(trap, 0))
        break
    }
  },
  harms(trap) {
    const { x, y } = birdAt(trap, trap.at)
    return [around(x, y, BIRD.half, BIRD.high)]
  },
  /** The weights that wind it. */
  handles(trap): Box[] {
    const { x, y } = farOf(trap)
    return [around(x, y, WEIGHTS.half, WEIGHTS.high)]
  },
  onBlow(trap, run) {
    if (trap.mood === "idle") count(trap, run, 1)
    return true
  },
}
