import type { Box } from "@/src/sim/body"
import { ownStats } from "@/src/sim/heirs"
import { canDash, type Hero, spendDash, startMove } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Stats } from "@/src/sim/stats"
import { cutShots } from "@/src/sim/stepShots"
import type { Knack } from "./knack"

/*
 * The speed of the war horse is all its strength. It is slow at first, gets faster
 * for as long as it runs one way, and slides on when it should stop. At a gallop its
 * lance rides down all that is in its way, without a button, and no hit stops it.
 * At a stand it only shoves with it, to make room for a run-up. A horseshoe saves it one,
 * and each foe on the lance gives one back.
 */

export type WarhorseKnack = {
  of: "warhorse"
  /**
   * A "shy" is a hop back, which is all of a dash that it can do from a stand.
   * "rear" and "wheel" come before a gallop, from standing and out of another one.
   * A "stumble" is what a guard makes of it.
   */
  phase: "calm" | "shy" | "rear" | "wheel" | "gallop" | "stumble"
  /** For how many steps. */
  steps: number
  /** Steps that it has run the same way without a stop. */
  runUp: number
  shoes: number
  /** Blows from a stand that landed since they last won it one. */
  luck: number
  /** Foes on the lance, one after the other, without having lost the gallop. */
  row: number
  /** Steps for which it runs on by itself, whatever is held. */
  bolting: number
  /** How many times its usual speed it has now. */
  pace: number
  /** The stats that it has made so fast, and what that has made of their speed. */
  stats: Stats | null
  speed: number
  /** Those that this gallop has already ridden down, by number. */
  ridden: number[]
  /** How fast it went when the last step was over. */
  going: number
  isSliding: boolean
  /** What it had before the hit that is just now landing. */
  health: number
  /** The number of the swing that has a whole gallop in it. */
  heavySwing: number
}

export const RUN_UP_STEPS = 44
/** At first it only walks, so that a short jump is easy to judge. */
const WALK_STEPS = 22
/** Below this part of its speed it isn't running. */
const LEAST_SPEED = 0.8
export const GALLOP_PACE = 2
/** Above this part of its walk it slides, and in the air it never does. */
const SLIDES_FROM = 1.45
/** Each foe in a row makes it so much faster. */
const ROW_PACE = 0.16
/** With so many in a row, it is at full tilt: no guard and no ward stops it. */
const FULL_TILT = 2

export const MOST_SHOES = 3
/** So many blows from a stand win it a horseshoe. */
export const LUCKY = 2
/** What it loses of its speed in a step, against its will and with it. */
const STOPPING = 0.75
const TURNING = 1.1

const SHY_STEPS = 11
/** As it hops back it kicks at what is before it. */
const KICK = { until: 5, reach: 135, high: 120, damage: 1.5, push: 1.2 }
const SHY_SPEED = 15
const SHY_UP = 8

const REAR_STEPS = 15
const WHEEL_STEPS = 10
const WHEEL_BRAKING = 0.78
const BOLT_STEPS = 20

const STUMBLE_STEPS = 14
const STUMBLE_SPEED = 8
const STUMBLE_UP = 7

/** What the lance takes at a gallop, as a part of a blow. */
const RIDE_DAMAGE = 5
const RIDE_PUSH = 1.5
/** The same of a swing that has a whole gallop in it. */
const JOUST_DAMAGE = 6.5
/** What is left of a hit at a gallop. */
const HARDENED = 0.4
const RIDE_UP = 13
/** So high above the ground is the lance, from its top to its bottom. */
const LANCE_TOP = 118
const LANCE_BOTTOM = 14
/** For so long after a gallop, those that it rode down still do it no harm. */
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
  // With another weapon come new stats, which know of no gallop. In a copy of a run
  // they are others too, but as fast as they were.
  const isSame = stats === state.stats || stats.speed === state.speed
  const was = isSame ? state.pace : 1
  stats.speed *= pace / was
  state.pace = pace
  state.stats = stats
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
  setPace(state, run, paceOf(state))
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

/** How fast it is with nothing in its way, by how long it has run. */
const paceOf = ({ runUp, row, phase }: WarhorseKnack) =>
  phase === "gallop"
    ? GALLOP_PACE + ROW_PACE * Math.min(FULL_TILT + 1, row)
    : 1 +
      ((GALLOP_PACE - 1) * Math.max(0, runUp - WALK_STEPS)) /
        (RUN_UP_STEPS - WALK_STEPS)

/** Whether it goes on the way that it looks, as fast as it can. */
const isRunning = ({ hero, stats }: Run, state: WarhorseKnack) => {
  const speed = (stats.speed / state.pace) * LEAST_SPEED
  return hero.move === "free" && hero.vx * hero.facing >= speed
}

const wayOf = ({ held }: Hero) => Number(held.right) - Number(held.left)

/** Digs its hooves in, if it has a horseshoe left for it. */
const useShoe = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  if (hero.spellWait === 0 || !hero.isGrounded) return
  hero.spellWait = 0
  if (state.shoes === 0 || isAtFullTilt(state)) {
    tell(run, "noShoe", 0)
    return
  }
  state.shoes -= 1
  if (isGalloping(state)) {
    state.row = FULL_TILT
    setPace(state, run, paceOf(state))
    tell(run, "fullTilt", 0.3)
    return
  }
  const way = wayOf(hero)
  if (way !== 0) hero.facing = way > 0 ? 1 : -1
  setPhase(state, "rear")
  startMove(hero, "knack")
  tell(run, "rear", 0.1)
}

const lanceOf = ({ x, y, facing }: Hero, reach: number): Box => ({
  left: Math.min(x, x + facing * reach),
  right: Math.max(x, x + facing * reach),
  top: y - LANCE_TOP,
  bottom: y - LANCE_BOTTOM,
})

const kick = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  const { reach, high, damage, push } = KICK
  const box = { ...lanceOf(hero, reach), top: hero.y - high, bottom: hero.y }
  const own = ownStats(run)
  hitIn(run, box, () => own.damage * damage, {
    kind: "knack",
    pushTo: () => own.push * push,
    struck: state.ridden,
  })
}

/** Round at once, with all the speed that it has, or back a little from a stand. */
const useReins = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  if (hero.dashWait === 0 || !canDash(hero, run.stats)) return
  spendDash(hero, run.stats)
  hero.struck = []
  if (isGalloping(state)) {
    setPhase(state, "wheel")
    hero.facing = hero.facing > 0 ? -1 : 1
  } else {
    const way = wayOf(hero)
    if (way !== 0) hero.facing = way > 0 ? 1 : -1
    calmDown(state, run)
    setPhase(state, "shy")
    state.ridden = []
    hero.vx = -hero.facing * SHY_SPEED
    hero.vy = -SHY_UP
    hero.isJumping = false
  }
  startMove(hero, "dash")
  tell(run, state.phase, 0.1)
}

/** So much horse doesn't stand still at once. */
const slideOn = (state: WarhorseKnack, run: Run) => {
  const { hero, stats } = run
  const { going } = state
  const way = Math.sign(going)
  const isFast = Math.abs(going) > (stats.speed / state.pace) * SLIDES_FROM
  const wants = wayOf(hero)
  const isStopped = hero.vx === 0 && Math.abs(going) > TURNING * 4
  const isBusy = hero.move !== "free" || !hero.isGrounded || state.steps === 0
  if (!isFast || wants === way || isBusy || isStopped) {
    state.isSliding = false
    return
  }
  hero.vx = way * (Math.abs(going) - (wants === 0 ? STOPPING : TURNING))
  hero.facing = way > 0 ? 1 : -1
  if (!state.isSliding && hero.isGrounded) tell(run, "skid", 0.1)
  state.isSliding = true
}

const runOn = (state: WarhorseKnack, { hero }: Run) => {
  if (state.bolting === 0) return
  state.bolting -= 1
  const { facing, held } = hero
  hero.held = { ...held, left: facing < 0, right: facing > 0 }
}

/** Hits all that is on the lance, each thing only once in a gallop. */
const rideDown = (state: WarhorseKnack, run: Run) => {
  const { hero, events } = run
  const { ridden } = state
  const lance = lanceOf(hero, run.stats.reach)
  cutShots(run, lance)
  const before = [...ridden]
  const count = events.length
  const damage = ownStats(run).damage * RIDE_DAMAGE
  hitIn(run, lance, () => damage, { kind: "knack", struck: ridden })
  if (!events.slice(count).some(({ type }) => type === "clang")) return
  // Whom it hasn't hit it can still run into.
  state.ridden = before
  stumble(state, run)
}

/** One step of all that isn't running: it rears, wheels, shies or stumbles. */
const steer = (state: WarhorseKnack, run: Run) => {
  const { hero, stats } = run
  if (state.phase === "stumble") {
    if (state.steps < STUMBLE_STEPS) return
    startMove(hero, "free")
    calmDown(state, run)
    return
  }
  if (state.phase === "shy") {
    if (state.steps < SHY_STEPS) return
    startMove(hero, "free")
    hero.vx *= WHEEL_BRAKING / 2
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
}

export const warhorse: Knack<WarhorseKnack> = {
  create: () => ({
    of: "warhorse",
    phase: "calm",
    steps: 0,
    runUp: 0,
    shoes: MOST_SHOES,
    luck: 0,
    row: 0,
    bolting: 0,
    pace: 1,
    stats: null,
    speed: 0,
    ridden: [],
    heavySwing: 0,
    going: 0,
    isSliding: false,
    health: 0,
  }),
  step(state, run) {
    const { hero } = run
    state.steps += 1
    if (hero.move === "dash") steer(state, run)
    runOn(state, run)
    if (hero.move === "free") useShoe(state, run)
    // Out of a blow as well, as others can dash.
    if (["free", "swing", "plunge"].includes(hero.move)) useReins(state, run)
    // A blow has thrown it out of this.
    const isMovedByIt = hero.move === "knack" || hero.move === "dash"
    if (!isMovedByIt && !["calm", "gallop"].includes(state.phase)) {
      calmDown(state, run)
    }
  },
  move: steer,
  after(state, run) {
    const { hero } = run
    if (state.phase === "shy" && state.steps < KICK.until) kick(state, run)
    slideOn(state, run)
    state.going = hero.vx
    if (hero.move === "swing" && isGalloping(state)) {
      state.heavySwing = hero.swings
      calmDown(state, run)
      return
    }
    if (hero.move === "knack" || hero.move === "dash") return
    if (!isRunning(run, state)) {
      const hasHitWall = isGalloping(state) && hero.vx === 0
      if (hasHitWall && hero.move === "free") tell(run, "skid", 0.2)
      if (state.phase === "gallop" || state.runUp > 0) calmDown(state, run)
      return
    }
    if (isGalloping(state)) {
      rideDown(state, run)
      return
    }
    if (hero.isGrounded) state.runUp += 1
    if (state.runUp >= RUN_UP_STEPS) gallop(state, run)
    else setPace(state, run, paceOf(state))
  },
  strike(state, { hero }, blow) {
    const { kind } = blow
    if (kind === "swing" && state.heavySwing === hero.swings) {
      blow.damage *= JOUST_DAMAGE
      blow.push *= RIDE_PUSH
    }
    if (kind !== "knack" || !isGalloping(state)) return
    blow.push *= RIDE_PUSH
    blow.isMighty = isAtFullTilt(state)
  },
  hit(state, run, { kind, foe }) {
    if (kind === "swing" || kind === "plunge" || kind === "throw") {
      state.luck += 1
      if (state.luck < LUCKY) return
      state.luck = 0
      if (state.shoes < MOST_SHOES) tell(run, "shoe", 0.1)
      state.shoes = Math.min(MOST_SHOES, state.shoes + 1)
      return
    }
    if (kind !== "knack" || !isGalloping(state)) return
    foe.vy = Math.min(foe.vy, -RIDE_UP / Math.max(1, kindOf(foe.kind).weight))
    state.shoes = Math.min(MOST_SHOES, state.shoes + 1)
    state.row += 1
    setPace(state, run, paceOf(state))
    tell(run, state.row === FULL_TILT ? "fullTilt" : "ride", 0.3)
  },
  /** It rides right through whom it has on the lance. */
  takes(state, { hero }, { by }) {
    const { phase, steps, ridden } = state
    state.health = hero.health
    if (typeof by !== "object" || !("foe" in by)) return false
    return (
      ridden.includes(by.foe.id) && (phase !== "calm" || steps < RIDDEN_STEPS)
    )
  },
  /** At a gallop it is only grazed, and goes on as if nothing had been. */
  hurt(state, run) {
    const { hero, events } = run
    if (!isGalloping(state)) {
      calmDown(state, run)
      return
    }
    const last = events.pop()
    if (last?.type !== "heroHurt") return
    const damage = Math.ceil(last.damage * HARDENED)
    hero.health = Math.max(0, state.health - damage)
    events.push({ ...last, damage })
    if (hero.health === 0) return
    startMove(hero, "free")
    hero.vx = state.going
    hero.vy = 0
  },
  enteredRoom(state) {
    state.ridden = []
    state.shoes = Math.max(1, state.shoes)
  },
}
