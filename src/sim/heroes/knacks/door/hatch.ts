import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { type Door, type DoorwardKnack, tell } from "./door"

/*
 * The cellar hatch: his door lies flat on the floor. Its two leaves fly open, and up
 * goes whoever stands on it, he as well.
 */

/** So far to each side it lies, and so high it throws them at once. */
export const HATCH_HALF = 92
const HATCH_HEIGHT = 150
/** How fast they fly up. */
const FLING = 25
const FLINGS_HIM = 27
/** For so long nobody up there knows what is going on. */
const LOST_STEPS = 60
/** What the floor does to them, as a part of what the door does. */
const THUD_DAMAGE = 0.5
/** After so many steps it has landed, or hangs somewhere. */
const MOST_STEPS = 110
/** He pops out of the floor. */
export const HATCH_HOP = 23

export const hatchBox = ({ x, y }: Pick<Door, "x" | "y">): Box => ({
  left: x - HATCH_HALF,
  right: x + HATCH_HALF,
  top: y - HATCH_HEIGHT,
  bottom: y,
})

const fling = (state: DoorwardKnack, foe: Foe) => {
  foe.vx = 0
  foe.vy = -FLING
  foe.isGrounded = false
  foe.stunSteps = Math.max(foe.stunSteps, LOST_STEPS / 2)
  foe.dazedSteps = Math.max(foe.dazedSteps, LOST_STEPS)
  state.flung = state.flung.filter((other) => other.foe !== foe.id)
  state.flung.push({ foe: foe.id, steps: 0 })
}

/** The leaves have just flown open under these. */
export const flingUp = (
  state: DoorwardKnack,
  run: Run,
  struck: readonly number[],
) => {
  for (const foe of run.rooms[run.at].foes) {
    if (struck.includes(foe.id) && !isHeavy(foe)) fling(state, foe)
  }
}

export const flingHim = (run: Run, door: Door) => {
  const { hero } = run
  const isOnIt = hero.isGrounded && overlaps(boxOf(hero), hatchBox(door))
  if (!isOnIt || hero.move !== "free") return
  hero.vy = -FLINGS_HIM
  hero.isGrounded = false
  // Letting go of the key of a jump doesn't cut it short.
  hero.isJumping = false
  tell(run, "fling", 0, hero)
}

/** What goes up comes down. */
export const stepFlung = (state: DoorwardKnack, run: Run) => {
  if (state.flung.length === 0) return
  const { foes } = run.rooms[run.at]
  const still: DoorwardKnack["flung"] = []
  for (const one of state.flung) {
    const foe = foes.find(({ id }) => id === one.foe)
    if (!foe) continue
    one.steps += 1
    if (one.steps < 4 || !foe.isGrounded) {
      if (one.steps < MOST_STEPS) still.push(one)
      continue
    }
    tell(run, "thud", 0.15, foe)
    const damage = run.stats.doorDamage * THUD_DAMAGE
    hurtFoe(run, foe, damage, foe.facing, { kind: "knack", push: 0 })
  }
  state.flung = still
}
