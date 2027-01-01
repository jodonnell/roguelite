import { boxOf, type Direction, middleOf, overlaps } from "@/src/sim/body"
import { ignite } from "@/src/sim/finds/burn"
import { CELL } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import { ownStats } from "@/src/sim/ringers"
import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { isHeavy } from "./charge"
import { speedOf, stun, tell } from "./light"

/*
 * What becomes of the bell with hot butter on its rim: it doesn't stand any more, but
 * races off, through whoever isn't too heavy, and comes back from walls.
 */

/** For so many steps he can race about, if he holds the key. */
export const GLIDE_STEPS = 70
const GLIDE_SPEED = 19
const STEERING = 1.5
/** After a wall he can't steer right back into it. */
const REBOUND_STEPS = 14
/** What it takes as a part of a blow, besides the burn. */
const SKITTLE_PART = 0.6
const SKITTLED_STEPS = 34
const SKITTLE_PUSH = 9
const SKITTLE_UP = 10
const SKITTLE_FREEZE = 3
const DOOR_WITHIN = 1.5 * CELL
/** The rim is this much wider than he is. */
const RIM = 16
/** It doesn't hit unless it is this fast. */
const HITS_FROM = 7

export const isButtered = ({ finds }: Run) => finds.has.includes("hotButter")

const wayHeld = ({ hero: { held } }: Run) =>
  Number(held.right) - Number(held.left)

export const pushOff = (state: BellguardKnack, run: Run) => {
  const { hero } = run
  state.way = (wayHeld(run) || hero.facing) as Direction
  state.skittled = []
  state.rebound = 0
  if (hero.isGrounded) hero.vx = state.way * GLIDE_SPEED
}

const turnRound = (state: BellguardKnack, run: Run) => {
  state.way = state.way === 1 ? -1 : 1
  state.skittled = []
  state.rebound = REBOUND_STEPS
  run.hero.vx = state.way * GLIDE_SPEED
  tell(run, "bounced", 0.15)
}

/** It turns before a door as well: nobody means to leave a fight like this. */
const leavesRoom = ({ way }: BellguardKnack, { hero, rooms, at }: Run) => {
  const wide = rooms[at].grid[0].length * CELL
  const left = way > 0 ? wide - hero.x : hero.x
  return left < DOOR_WITHIN
}

/** On its rim it neither slows down nor stops. */
export const glide = (state: BellguardKnack, run: Run) => {
  const { hero } = run
  const isAtWall = hero.vx === 0 && state.bellSteps > 1
  if (isAtWall || leavesRoom(state, run)) turnRound(state, run)
  state.rebound = Math.max(0, state.rebound - 1)
  const held = wayHeld(run)
  if (held !== 0 && state.rebound === 0 && held !== state.way) {
    state.way = held as Direction
    state.skittled = []
  }
  const wanted = state.way * GLIDE_SPEED
  const short = wanted - hero.vx
  hero.vx += Math.sign(short) * Math.min(STEERING, Math.abs(short))
  // It never quite stands still as it turns, or it would seem to have met a wall.
  if (hero.vx === 0) hero.vx = state.way
  hero.facing = state.way
}

const skittle = (state: BellguardKnack, run: Run, foe: Foe) => {
  const { way } = state
  const { health } = foe
  state.skittled.push(foe.id)
  const damage = ownStats(run).damage * SKITTLE_PART
  const { freeze } = run
  hurtFoe(run, foe, damage, way, { kind: "knack", push: 0.5 })
  // It came upon a guard.
  if (foe.health === health) {
    turnRound(state, run)
    return
  }
  ignite(run, foe)
  tell(run, "skittled", 0.2, middleOf(foe))
  if (isHeavy(foe)) {
    const { skittled } = state
    turnRound(state, run)
    state.skittled = skittled
    return
  }
  // It goes on through them, and doesn't stop for each as a blow does.
  if (foe.health > 0) run.freeze = Math.max(freeze, SKITTLE_FREEZE)
  stun(foe, run.hero, SKITTLED_STEPS)
  // Up and to the side that he came from, so that he gets through under it.
  foe.vx = speedOf(foe, -way * SKITTLE_PUSH)
  foe.vy = speedOf(foe, -SKITTLE_UP)
}

/** Whatever is on its way, but for those who strike just then. */
export const skittleAll = (state: BellguardKnack, run: Run) => {
  const { hero } = run
  if (Math.abs(hero.vx) < HITS_FROM) return
  const { left, right, ...rest } = boxOf(hero)
  const box = { left: left - RIM, right: right + RIM, ...rest }
  const { way } = state
  for (const foe of run.rooms[run.at].foes) {
    if (foe.safeSteps > 0 || state.skittled.includes(foe.id)) continue
    if (foe.mood === "strike" && foe.stunSteps === 0) continue
    if (!boxesOf(foe).some((one) => overlaps(box, one))) continue
    skittle(state, run, foe)
    if (state.way !== way) return
  }
  hitIn(run, box, () => 0, { kind: "knack", struck: [], sparesFoes: true })
}
