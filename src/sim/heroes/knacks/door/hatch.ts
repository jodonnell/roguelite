import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { type Door, type DoorwardKnack, tell } from "./door"
import { wind } from "./wind"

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
/** So much later the leaves fall shut, and what they do then. */
const CLAPS_AFTER = 12
const CLAP_DAMAGE = 0.6
/** For so long he is as good as a cork, this wide and so far over his head. */
const CORK_STEPS = 20
const CORK_HALF = 46
const CORK_ABOVE = 16
const CORK_DAMAGE = 1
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
    if (!struck.includes(foe.id)) continue
    if (isHeavy(foe)) {
      state.flung.push({ foe: foe.id, steps: 0, isHeavy: true })
    } else fling(state, foe)
  }
}

export const flingHim = (state: DoorwardKnack, run: Run, door: Door) => {
  const { hero } = run
  const isOnIt = hero.isGrounded && overlaps(boxOf(hero), hatchBox(door))
  if (!isOnIt || hero.move !== "free") return
  hero.vy = -FLINGS_HIM
  hero.isGrounded = false
  // Letting go of the key of a jump doesn't cut it short.
  hero.isJumping = false
  state.cork = { steps: 0, struck: [] }
  hero.safeSteps = Math.max(hero.safeSteps, CORK_STEPS)
  tell(run, "fling", 0, hero)
}

/** Up he goes, and his head is harder than whoever hangs over him. */
export const stepCork = (state: DoorwardKnack, run: Run) => {
  const { cork } = state
  if (!cork) return
  const { hero, stats } = run
  cork.steps += 1
  if (cork.steps > CORK_STEPS || hero.vy >= 0 || hero.move !== "free") {
    state.cork = null
    return
  }
  const around: Box = {
    left: hero.x - CORK_HALF,
    right: hero.x + CORK_HALF,
    top: hero.y - hero.height - CORK_ABOVE,
    bottom: hero.y,
  }
  const count = cork.struck.length
  hitIn(run, around, () => stats.doorDamage * CORK_DAMAGE, {
    kind: "knack",
    struck: cork.struck,
  })
  if (cork.struck.length === count) return
  tell(run, "cork", 0.2, { x: hero.x, y: hero.y - hero.height })
  if (state.door) wind(run, state.door)
}

/** The leaves fall shut again, on the feet of who was too heavy for them. */
const clap = (state: DoorwardKnack, run: Run, foe: Foe) => {
  const { door } = state
  if (!door || !overlaps(boxOf(foe), hatchBox(door))) return
  tell(run, "clap", 0.2, { x: foe.x, y: door.y })
  const damage = run.stats.doorDamage * CLAP_DAMAGE
  hurtFoe(run, foe, damage, foe.x < door.x ? -1 : 1, { kind: "knack", push: 0 })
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
    if (one.isHeavy) {
      if (one.steps < CLAPS_AFTER) still.push(one)
      else clap(state, run, foe)
      continue
    }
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
