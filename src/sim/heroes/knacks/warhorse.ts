import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { type Hero, startMove } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import { boxOfProp } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { cutShots } from "@/src/sim/stepShots"
import { hitProp } from "@/src/sim/hits"
import type { Knack } from "./knack"

/*
 * The war horse builds up speed. Once it gallops, its lance rides down all that is
 * in its way, without a button. A horseshoe wheels it round at full speed, or takes
 * it from standing into a gallop, and each foe on the lance gives one back.
 */

export type WarhorseKnack = {
  of: "warhorse"
  /**
   * "rear" and "wheel" come before a gallop, from standing and out of another one.
   * A "stumble" is what a wall or a guard makes of it.
   */
  phase: "calm" | "rear" | "wheel" | "gallop" | "stumble"
  /** For how many steps. */
  steps: number
  /** Steps that it has run the same way without a stop. */
  runUp: number
  shoes: number
  /** Foes on the lance, one after the other, without having lost the gallop. */
  row: number
  /** Steps for which it runs on by itself, whatever is held. */
  bolting: number
  /** How many times its usual speed it has now. */
  pace: number
  /** What that has made of its speed. */
  speed: number
  /** Those that this gallop has already ridden down, by number. */
  ridden: number[]
  /** The number of the swing that has a whole gallop in it. */
  heavySwing: number
}

export const RUN_UP_STEPS = 34
/** A step of a dash is worth so many of a run. */
const DASH_WORTH = 4
/** Below this part of its speed it isn't running. */
const LEAST_SPEED = 0.8
const GALLOP_PACE = 1.5
/** Each foe in a row makes it so much faster. */
const ROW_PACE = 0.11
/** With so many in a row, it is at full tilt: no guard and no ward stops it. */
const FULL_TILT = 2

export const MOST_SHOES = 3
const REAR_STEPS = 15
const WHEEL_STEPS = 10
const WHEEL_BRAKING = 0.78
const BOLT_STEPS = 20

const STUMBLE_STEPS = 18
const STUMBLE_SPEED = 8
const STUMBLE_UP = 7

/** What the lance takes at a gallop, as a part of a blow. */
const RIDE_DAMAGE = 3.5
const RIDE_PUSH = 1.5
const RIDE_UP = 13
/** So high above the ground is the lance, from its top to its bottom. */
const LANCE_TOP = 118
const LANCE_BOTTOM = 14
/** A foe that was ridden down harms nobody for so long. */
const RIDDEN_STEPS = 24

export const isGalloping = ({ phase }: WarhorseKnack) => phase === "gallop"
export const isAtFullTilt = ({ row }: WarhorseKnack) => row >= FULL_TILT

const tell = ({ hero, events }: Run, what: string, force: number) => {
  const { x, y } = hero
  events.push({ type: "knack", hero: "warhorse", what, force, x, y })
}

const setPhase = (state: WarhorseKnack, phase: WarhorseKnack["phase"]) => {
  state.phase = phase
  state.steps = 0
}

/** Its speed is a stat, which finds may change too: so only its part is set. */
const setPace = (state: WarhorseKnack, { stats }: Run, pace: number) => {
  // With another weapon come new stats, which know of no gallop.
  const was = stats.speed === state.speed ? state.pace : 1
  stats.speed *= pace / was
  state.pace = pace
  state.speed = stats.speed
}

const calmDown = (state: WarhorseKnack, run: Run) => {
  setPhase(state, "calm")
  setPace(state, run, 1)
  state.runUp = 0
  state.row = 0
  state.bolting = 0
}

const gallop = (state: WarhorseKnack, run: Run) => {
  setPhase(state, "gallop")
  setPace(state, run, GALLOP_PACE + ROW_PACE * state.row)
  state.ridden = []
  tell(run, "gallop", 0.15)
}

/** Away from what it ran into. */
const stumble = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  calmDown(state, run)
  setPhase(state, "stumble")
  startMove(hero, "knack")
  hero.vx = -hero.facing * STUMBLE_SPEED
  hero.vy = -STUMBLE_UP
  hero.isJumping = false
  tell(run, "stumble", 0.45)
}

/** Whether it goes on the way that it looks, as fast as it can. */
const isRunning = ({ hero, stats }: Run, state: WarhorseKnack) => {
  const speed = (stats.speed / state.pace) * LEAST_SPEED
  const isFree = hero.move === "free" || hero.move === "dash"
  return isFree && hero.vx * hero.facing >= speed
}

/** Digs its hooves in, if it has a horseshoe left for it. */
const useShoe = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  if (hero.spellWait === 0 || !hero.isGrounded) return
  if (hero.move !== "free") return
  hero.spellWait = 0
  if (state.shoes === 0) {
    tell(run, "noShoe", 0)
    return
  }
  state.shoes -= 1
  const isWheeling = isGalloping(state)
  setPhase(state, isWheeling ? "wheel" : "rear")
  const way = Number(hero.held.right) - Number(hero.held.left)
  if (isWheeling) hero.facing = hero.facing > 0 ? -1 : 1
  else if (way !== 0) hero.facing = way > 0 ? 1 : -1
  startMove(hero, "knack")
  tell(run, state.phase, 0.1)
}

const runOn = (state: WarhorseKnack, { hero }: Run) => {
  if (state.bolting === 0) return
  state.bolting -= 1
  const { facing, held } = hero
  hero.held = { ...held, left: facing < 0, right: facing > 0 }
}

const lanceOf = ({ x, y, facing }: Hero, reach: number): Box => ({
  left: Math.min(x, x + facing * reach),
  right: Math.max(x, x + facing * reach),
  top: y - LANCE_TOP,
  bottom: y - LANCE_BOTTOM,
})

/** Rides down one foe. Tells whether it was stopped by it. */
const ride = (state: WarhorseKnack, run: Run, foe: Foe): boolean => {
  const { hero, stats } = run
  const { health, isWarded } = foe
  state.ridden.push(foe.id)
  hurtFoe(run, foe, stats.damage * RIDE_DAMAGE, hero.facing, "knack")
  const isHit = foe.health < health || foe.isWarded !== isWarded
  if (isHit) foe.safeSteps = RIDDEN_STEPS
  return !isHit
}

/** Hits all that is on the lance, each thing only once in a gallop. */
const rideDown = (state: WarhorseKnack, run: Run) => {
  const { hero, stats } = run
  const room = run.rooms[run.at]
  const lance = lanceOf(hero, stats.reach)
  cutShots(run, lance)
  for (const prop of room.props) {
    if (state.ridden.includes(prop.id)) continue
    if (!overlaps(lance, boxOfProp(prop))) continue
    state.ridden.push(prop.id)
    hitProp(run, prop)
  }
  for (const foe of room.foes) {
    if (state.ridden.includes(foe.id) || foe.safeSteps > 0) continue
    const isMet = boxesOf(foe).some((box) => overlaps(lance, box))
    if (isMet && ride(state, run, foe)) {
      stumble(state, run)
      return
    }
  }
}

/** Those that it is just riding through do it no harm. */
const passThrough = ({ ridden }: WarhorseKnack, run: Run) => {
  const box = boxOf(run.hero)
  for (const foe of run.rooms[run.at].foes) {
    if (!ridden.includes(foe.id)) continue
    if (!boxesOf(foe).some((other) => overlaps(box, other))) continue
    foe.safeSteps = Math.max(foe.safeSteps, 3)
  }
}

export const warhorse: Knack<WarhorseKnack> = {
  create: () => ({
    of: "warhorse",
    phase: "calm",
    steps: 0,
    runUp: 0,
    shoes: MOST_SHOES,
    row: 0,
    bolting: 0,
    pace: 1,
    speed: 0,
    ridden: [],
    heavySwing: 0,
  }),
  step(state, run) {
    const { hero } = run
    state.steps += 1
    runOn(state, run)
    useShoe(state, run)
    // A blow has thrown it out of this.
    const isMovedByIt = hero.move === "knack"
    if (!isMovedByIt && !["calm", "gallop"].includes(state.phase)) {
      calmDown(state, run)
    }
  },
  move(state, run) {
    const { hero, stats } = run
    if (state.phase === "stumble") {
      if (state.steps < STUMBLE_STEPS) return
      startMove(hero, "free")
      calmDown(state, run)
      return
    }
    hero.vx *= WHEEL_BRAKING
    const isReady =
      state.steps >= (state.phase === "wheel" ? WHEEL_STEPS : REAR_STEPS)
    if (!isReady) return
    startMove(hero, "free")
    gallop(state, run)
    state.bolting = BOLT_STEPS
    hero.vx = hero.facing * stats.speed
  },
  after(state, run) {
    const { hero } = run
    if (hero.move === "swing" && isGalloping(state)) {
      state.heavySwing = hero.swings
      calmDown(state, run)
      return
    }
    if (hero.move === "knack") {
      if (state.phase !== "stumble") passThrough(state, run)
      return
    }
    if (!isRunning(run, state)) {
      const hasHitWall = isGalloping(state) && hero.vx === 0
      if (hasHitWall && hero.move === "free") stumble(state, run)
      else if (state.phase === "gallop" || state.runUp > 0) calmDown(state, run)
      return
    }
    if (isGalloping(state)) {
      rideDown(state, run)
      passThrough(state, run)
      return
    }
    if (hero.isGrounded || hero.move === "dash") {
      state.runUp += hero.move === "dash" ? DASH_WORTH : 1
    }
    if (state.runUp >= RUN_UP_STEPS) gallop(state, run)
  },
  strike(state, { hero }, blow) {
    const { kind } = blow
    if (kind === "swing" && state.heavySwing === hero.swings) {
      blow.damage *= RIDE_DAMAGE
      blow.push *= RIDE_PUSH
    }
    if (kind !== "knack") return
    blow.push *= RIDE_PUSH
    blow.isMighty = isAtFullTilt(state)
  },
  hit(state, run, { kind, foe }) {
    if (kind !== "knack") return
    foe.vy = Math.min(foe.vy, -RIDE_UP / Math.max(1, kindOf(foe.kind).weight))
    state.shoes = Math.min(MOST_SHOES, state.shoes + 1)
    state.row += 1
    setPace(state, run, GALLOP_PACE + ROW_PACE * Math.min(FULL_TILT, state.row))
    tell(run, state.row === FULL_TILT ? "fullTilt" : "ride", 0.3)
  },
  hurt(state, run) {
    calmDown(state, run)
  },
  enteredRoom(state) {
    state.ridden = []
    state.shoes = Math.max(1, state.shoes)
  },
}
