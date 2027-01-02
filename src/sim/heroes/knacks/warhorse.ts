import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { ownStats } from "@/src/sim/heirs"
import {
  canDash,
  type Hero,
  lateWay,
  spendDash,
  startMove,
} from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { harmsOf, hurtsByTouch, kindOf } from "@/src/sim/stepFoes"
import { cutShots } from "@/src/sim/stepShots"
import type { Knack } from "./knack"
import { runOnAir } from "./tack/air"
import { canFork, holdFork, LIFTS_FOR, putOnFork } from "./tack/fork"

/*
 * The speed of the war horse is what it saves up, and then spends. It is slow at first,
 * and gets faster for as long as it runs. At a gallop its lance rides down all that is
 * in its way, without a button, and no hit stops it. But its strongest blows are those
 * that end a gallop: the lance, and a stamp that stops it on the spot, on the knack key.
 * It goes where it is steered: let go, and it stands; turn, and it keeps most of its run-up.
 * At a stand it only has its hooves, and a kick throws it into a run-up. A horseshoe
 * saves it one and has it charge at full tilt, which no guard stops. Each foe on the lance
 * gives one back. So does each blow that it gets out of the way of, and whoever it leaps
 * over gets its hooves: its dodging is its attack.
 */

export type WarhorseKnack = {
  of: "warhorse"
  /**
   * A "shy" is a hop back, which is all of a dash that it can do from a stand.
   * "rear" and "wheel" come before a gallop, from standing and out of another one.
   * A "stumble" is what a guard makes of it, and a "stamp" stops it on the spot.
   */
  phase: "calm" | "shy" | "rear" | "wheel" | "gallop" | "stumble" | "stamp"
  /** For how many steps. */
  steps: number
  /** Steps that it has run the same way without a stop. */
  runUp: number
  shoes: number
  /** Foes on the lance, one after the other, without having lost the gallop. */
  row: number
  /** Steps for which it runs on by itself, until another way is held than as it began. */
  bolting: number
  boltFrom: number
  /** For how many steps it has been turning, with its run-up kept. */
  turning: number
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
  /** Those that it has trampled in this leap, by number. */
  leapt: number[]
  /**
   * What would hurt it is very near just now, for so many steps. It is below 0 while
   * that is no longer a feat.
   */
  danger: number
  /** It has moved since then, and so it was no luck. */
  hasDodged: boolean
  /** The number of the swing in which its hooves have met a foe. */
  kicked: number
  /** What it does with the finds that only it is offered, see `tack/`. */
  onAir: number
  fork: number[]
  /** The way that was held when a wall turned it round, until that is let go. */
  roundFrom: number
}

export const RUN_UP_STEPS = 44
/** At first it only walks, so that a short jump is easy to judge. */
const WALK_STEPS = 22
/** Below this part of its speed it isn't running. */
const LEAST_SPEED = 0.8
export const GALLOP_PACE = 1.9
/** Above this part of its walk it slides, and in the air it never does. */
const SLIDES_FROM = 1.45
/** Each foe in a row makes it so much faster. */
const ROW_PACE = 0.12
/** With so many in a row, it is at full tilt: no guard and no ward stops it. */
const FULL_TILT = 2

export const MOST_SHOES = 3
/** What it loses of its speed in a step, against its will and with it. */
const STOPPING = 1.6
const TURNING = 2
/** What is left of a run-up when it is turned round, and for how long that may take. */
const KEPT_STEPS = 28
const TURN_STEPS = 14

const SHY_STEPS = 11
const SHY_SPEED = 15
const SHY_UP = 8

const REAR_STEPS = 15
const WHEEL_STEPS = 10
const WHEEL_BRAKING = 0.78
const BOLT_STEPS = 20

/** Up it goes, down come all its hooves, and it stands. */
export const STAMP_AT = 7
const STAMP_STEPS = 18
/** So far to each side, and as high as whoever stands there. */
export const STAMP_REACH = 150
const STAMP_HIGH = 90
/** What they take, as a part of a blow: a whole gallop is in it. */
export const STAMP_DAMAGE = 4.2
const STAMP_UP = 14

const STUMBLE_STEPS = 14
const STUMBLE_SPEED = 8
const STUMBLE_UP = 7

/** What the lance takes at a gallop, as a part of a blow: less than what ends one. */
const RIDE_DAMAGE = 2.2
/** The same at full tilt, for which it has reared, or has ridden down two in a row. */
const TILT_DAMAGE = 3.8
const RIDE_PUSH = 1.5
/** The same of a swing that has a whole gallop in it. */
export const JOUST_DAMAGE = 6.2
/** What is left of a hit at a gallop. */
export const HARDENED = 0.4
const RIDE_UP = 13
/** So high above the ground is the lance, from its top to its bottom. */
const LANCE_TOP = 118
const LANCE_BOTTOM = 14
/** For so long after a gallop, those that it rode down still do it no harm. */
export const RIDDEN_STEPS = 24

/** How deep under it its hooves get in a leap, and how far to each side. */
const LEAP_DEEP = 100
const LEAP_ASIDE = 56
/** What they take, as a part of a blow. */
export const LEAP_DAMAGE = 2.4
/** For so long whoever is under it can do nothing about it. */
export const LEAP_SAFE_STEPS = 14
/** So near it is a near miss. */
const NEAR_MISS = 95
/** Until the next one counts. */
const BREATHER = 40
/** Slower than this it only stood there. */
const DODGES_FROM = 4

export const isGalloping = ({ phase }: WarhorseKnack) => phase === "gallop"
/** Its hooves in a leap are no lance. */
const isOnLance = (state: WarhorseKnack, { id }: Foe) =>
  isGalloping(state) && state.ridden.includes(id)

export const isAtFullTilt = ({ row }: WarhorseKnack) => row >= FULL_TILT

/** What the lance takes from whom it rides down. */
export const rideDamage = (state: WarhorseKnack, run: Run) =>
  ownStats(run).damage * (isAtFullTilt(state) ? TILT_DAMAGE : RIDE_DAMAGE)

const tell = ({ hero, events }: Run, what: string, force: number) => {
  const { x, y } = hero
  events.push({ type: "knack", hero: "warhorse", what, force, x, y })
}

/** The same, but at the tip of its lance. */
const tellAt = (run: Run, what: string, force: number) => {
  const { x, y, facing } = run.hero
  run.events.push({
    type: "knack",
    hero: "warhorse",
    what,
    force,
    x: x + facing * lanceReach(run),
    y: y - (LANCE_TOP + LANCE_BOTTOM) / 2,
  })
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

const wayOf = ({ held }: Hero) => Number(held.right) - Number(held.left)

const calmDown = (state: WarhorseKnack, run: Run) => {
  // Calm already, it goes on counting: else each kick would begin `RIDDEN_STEPS` anew,
  // and whom it has once ridden down could never hurt it again.
  if (state.phase !== "calm") setPhase(state, "calm")
  setPace(state, run, 1)
  state.runUp = 0
  state.row = 0
  state.bolting = 0
  state.turning = 0
}

/** It is off by itself. Whatever is held only now counts for nothing until it changes. */
const bolt = (state: WarhorseKnack, { hero }: Run, steps: number) => {
  state.bolting = steps
  state.boltFrom = wayOf(hero)
}

/** Turned round by its rider it only has to shake itself, and is soon at a gallop again. */
const keepsRunUp = (state: WarhorseKnack, run: Run): boolean => {
  const { hero } = run
  const isTurned = wayOf(hero) !== 0 && hero.move === "free"
  if (!isTurned || state.runUp === 0 || state.turning >= TURN_STEPS)
    return false
  if (isGalloping(state)) setPhase(state, "calm")
  state.row = 0
  state.turning += 1
  state.runUp = Math.min(KEPT_STEPS, state.runUp)
  setPace(state, run, paceOf(state))
  return true
}

const gallop = (state: WarhorseKnack, run: Run) => {
  setPhase(state, "gallop")
  setPace(state, run, paceOf(state))
  state.runUp = RUN_UP_STEPS
  state.ridden = [...state.fork]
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

export const stampOf = ({ x, y }: Hero): Box => ({
  left: x - STAMP_REACH,
  right: x + STAMP_REACH,
  top: y - STAMP_HIGH,
  bottom: y + 10,
})

/** All the speed that it has goes into the floor, and with that it stands. */
const stamp = (run: Run) => {
  const { x } = run.hero
  const struck: number[] = []
  const damage = ownStats(run).damage * STAMP_DAMAGE
  hitIn(run, stampOf(run.hero), () => damage, {
    kind: "knack",
    struck,
    wayTo: (foe) => (foe.x < x ? -1 : 1),
  })
  for (const foe of run.rooms[run.at].foes) {
    if (!struck.includes(foe.id)) continue
    foe.vy = Math.min(foe.vy, -STAMP_UP / Math.max(1, kindOf(foe.kind).weight))
  }
  tell(run, "stamp", 0.5)
}

/** Out of a gallop it stamps. From a stand it is off at full tilt, for a horseshoe. */
const useShoe = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  if (hero.spellWait === 0 || !hero.isGrounded) return
  hero.spellWait = 0
  if (isGalloping(state)) {
    calmDown(state, run)
    setPhase(state, "stamp")
    startMove(hero, "knack")
    hero.vx = 0
    tell(run, "digIn", 0)
    return
  }
  if (state.shoes === 0) {
    tell(run, "noShoe", 0)
    return
  }
  state.shoes -= 1
  // What is left of a run-up is no part of this.
  calmDown(state, run)
  const way = wayOf(hero)
  if (way !== 0) hero.facing = way > 0 ? 1 : -1
  setPhase(state, "rear")
  startMove(hero, "knack")
  tell(run, "rear", 0.1)
}

export const lanceOf = ({ x, y, facing }: Hero, reach: number): Box => ({
  left: Math.min(x, x + facing * reach),
  right: Math.max(x, x + facing * reach),
  top: y - LANCE_TOP,
  bottom: y - LANCE_BOTTOM,
})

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
  if (state.roundFrom !== wayOf(hero)) state.roundFrom = 0
  if (state.bolting === 0 && state.roundFrom === 0) return
  const way = wayOf(hero)
  if (way !== 0 && way !== state.boltFrom) state.bolting = 0
  if (way !== state.boltFrom) state.boltFrom = 0
  if (state.bolting === 0 && state.roundFrom === 0) return
  state.bolting = Math.max(0, state.bolting - 1)
  const { facing, held } = hero
  hero.held = { ...held, left: facing < 0, right: facing > 0 }
}

/** What flies far when it is thrown is no longer than its own lance in its hand. */
export const lanceReach = (run: Run) =>
  run.stats.isThrown ? ownStats(run).reach : run.stats.reach

/** Hits all that is on the lance, each thing only once in a gallop. */
const rideDown = (state: WarhorseKnack, run: Run) => {
  const { hero, events } = run
  const { ridden } = state
  const lance = lanceOf(hero, lanceReach(run))
  cutShots(run, lance)
  const before = [...ridden]
  const count = events.length
  const damage = rideDamage(state, run)
  hitIn(run, lance, () => damage, { kind: "knack", struck: ridden })
  if (!events.slice(count).some(({ type }) => type === "clang")) return
  // Whom it hasn't hit it can still run into.
  state.ridden = before
  stumble(state, run)
}

/** Where its hooves are in a leap. */
export const hoovesOf = ({ x, y }: Hero): Box => ({
  left: x - LEAP_ASIDE,
  right: x + LEAP_ASIDE,
  top: y - 10,
  bottom: y + LEAP_DEEP,
})

/** With a ticket for the carousel, a wall only turns it round. */
const goRound = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  setPhase(state, "wheel")
  state.roundFrom = wayOf(hero)
  hero.facing = hero.facing > 0 ? -1 : 1
  startMove(hero, "dash")
  tell(run, "carousel", 0.2)
}

/**
 * One that no lance throws is pushed along on it, and into the next one. Two lords that
 * it gets in one gallop so have their heads knocked together.
 */
const knockTogether = (state: WarhorseKnack, run: Run, foe: Foe) => {
  const other = run.rooms[run.at].foes.find(
    ({ id }) => id !== foe.id && state.ridden.includes(id),
  )
  if (!other) return
  const x = (foe.x + other.x) / 2
  const y = Math.max(foe.y - foe.height, other.y - other.height)
  if (!kindOf(foe.kind).isTugged?.(foe, run)) return
  const what = "headsTogether"
  run.events.push({ type: "knack", hero: "warhorse", what, force: 0.5, x, y })
}

/** Those on the fork are held in a gallop, round a bend, and up to a blow. */
const holdOn = (state: WarhorseKnack, run: Run) => {
  if (state.fork.length === 0) return
  const { hero } = run
  const { phase, steps, heavySwing } = state
  const isWheeling = phase === "wheel" && hero.move === "dash"
  const isStriking = hero.move === "swing" && heavySwing === hero.swings
  if (!isGalloping(state) && !isWheeling && !isStriking) {
    state.fork = []
    return
  }
  const isSmashed = holdFork(run, state, {
    reach: lanceReach(run),
    damage: rideDamage(state, run),
    turned: isWheeling ? Math.min(1, steps / WHEEL_STEPS) : 0,
  })
  if (isSmashed) tellAt(run, "crash", 0.5)
}

const LEAPS = ["free", "dash", "swing"]

/**
 * Its hooves come from above as a plunge does, and so they answer all that a plunge is
 * the answer to. To all others they are what they are.
 */
export const hoovesAs = (foes: readonly Foe[], leapt: readonly number[]) =>
  foes.some(
    (foe) =>
      !leapt.includes(foe.id) &&
      kindOf(foe.kind).counter?.isMet(foe, "plunge", false),
  )
    ? "plunge"
    : "knack"

/**
 * Strikes whoever is under it in a leap, each only once, and throws them behind it.
 */
const trample = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  if (hero.isGrounded) state.leapt = []
  if (hero.isGrounded || !LEAPS.includes(hero.move)) return
  const way = (Math.sign(hero.vx) || hero.facing) > 0 ? -1 : 1
  // Whoever is beside it is still in its way, but one that is a whole hall is never that.
  const beside = run.rooms[run.at].foes
    .filter((foe) => !kindOf(foe.kind).isHollow)
    .filter((foe) => foe.y - foe.height < hero.y - 10)
    .map(({ id }) => id)
  const struck = [...state.leapt, ...beside]
  const { length } = struck
  const damage = ownStats(run).damage * LEAP_DAMAGE
  hitIn(run, hoovesOf(hero), () => damage, {
    kind: hoovesAs(run.rooms[run.at].foes, struck),
    struck,
    wayTo: () => way,
  })
  if (struck.length === length) return
  state.leapt.push(...struck.slice(length))
  hero.safeSteps = Math.max(hero.safeSteps, LEAP_SAFE_STEPS)
  tell(run, "trample", 0.25)
}

/** Whether something that would hurt it is as near as that. */
const isInDanger = ({ hero, rooms, at, shots }: Run): boolean => {
  const { left, right, top, bottom } = boxOf(hero)
  const near = {
    left: left - NEAR_MISS,
    right: right + NEAR_MISS,
    top: top - NEAR_MISS,
    bottom: bottom + NEAR_MISS,
  }
  return (
    rooms[at].foes.some(
      (foe) =>
        foe.mood === "strike" &&
        hurtsByTouch(foe) &&
        harmsOf(foe).some((box) => overlaps(box, near)),
    ) ||
    shots.some(
      (shot) =>
        !shot.isFriendly &&
        shot.age >= (shot.waits ?? 0) &&
        overlaps(boxOf(shot), near),
    )
  )
}

const gainShoe = (state: WarhorseKnack) => {
  state.shoes = Math.min(MOST_SHOES, state.shoes + 1)
}

/** What goes past it by a hair makes its blood boil. */
const watchDanger = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  if (state.danger < 0) {
    state.danger += 1
    return
  }
  if (isInDanger(run)) {
    state.danger += 1
    state.hasDodged ||= !hero.isGrounded || Math.abs(hero.vx) > DODGES_FROM
    return
  }
  const isFeat = state.danger > 0 && state.hasDodged
  state.danger = isFeat ? -BREATHER : 0
  state.hasDodged = false
  if (!isFeat) return
  gainShoe(state)
  tell(run, "nearMiss", 0)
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
  if (state.phase === "stamp") {
    hero.vx = 0
    if (state.steps === STAMP_AT) stamp(run)
    if (state.steps < STAMP_STEPS) return
    startMove(hero, "free")
    calmDown(state, run)
    return
  }
  if (state.phase === "shy") {
    const late = lateWay(hero)
    if (late !== 0) {
      hero.facing = late
      hero.vx = -late * Math.abs(hero.vx)
    }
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
  // It has gathered itself for this: no guard is to stop it.
  const isOff = state.phase === "rear"
  if (isOff) state.row = FULL_TILT
  gallop(state, run)
  if (isOff) tell(run, "fullTilt", 0.3)
  bolt(state, run, BOLT_STEPS)
  hero.vx = hero.facing * stats.speed
}

/** What its running makes of the step that is just over. */
const follow = (state: WarhorseKnack, run: Run) => {
  const { hero } = run
  trample(state, run)
  watchDanger(state, run)
  slideOn(state, run)
  state.going = hero.vx
  if (runOnAir(state, run, isGalloping(state))) tell(run, "onAir", 0)
  if (hero.move === "swing" && isGalloping(state)) {
    state.heavySwing = hero.swings
    calmDown(state, run)
    return
  }
  if (hero.move === "knack" || hero.move === "dash") return
  if (!isRunning(run, state)) {
    const hasHitWall = isGalloping(state) && hero.vx === 0
    const hasTicket = run.finds.has.includes("carouselTicket")
    if (hasHitWall && hasTicket && hero.move === "free") {
      goRound(state, run)
      return
    }
    if (hasHitWall && hero.move === "free") tell(run, "skid", 0.2)
    if (!hasHitWall && keepsRunUp(state, run)) return
    if (state.phase === "gallop" || state.runUp > 0) calmDown(state, run)
    return
  }
  state.turning = 0
  if (isGalloping(state)) {
    rideDown(state, run)
    return
  }
  if (hero.isGrounded) state.runUp += 1
  if (state.runUp >= RUN_UP_STEPS) gallop(state, run)
  else setPace(state, run, paceOf(state))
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
    boltFrom: 0,
    turning: 0,
    pace: 1,
    stats: null,
    speed: 0,
    ridden: [],
    heavySwing: 0,
    leapt: [],
    danger: 0,
    hasDodged: false,
    kicked: 0,
    onAir: 0,
    fork: [],
    roundFrom: 0,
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
    follow(state, run)
    holdOn(state, run)
  },
  strike(state, run, blow) {
    const { hero } = run
    const { kind } = blow
    const isOfHand = kind === "swing" || kind === "throw"
    if (isOfHand && state.heavySwing === hero.swings) {
      blow.damage *= JOUST_DAMAGE
      blow.push *= RIDE_PUSH
    }
    if (kind !== "knack" || !isOnLance(state, blow.foe)) return
    knockTogether(state, run, blow.foe)
    if (canFork(run, state, blow.foe)) blow.damage *= LIFTS_FOR
    blow.push *= RIDE_PUSH
    blow.isMighty = isAtFullTilt(state)
  },
  hit(state, run, { kind, foe }) {
    const { hero, stats } = run
    // Off who is over it there is no way to push itself.
    const isKick =
      kind === "swing" && state.heavySwing !== hero.swings && !hero.isHigh
    if (isKick && stats.ownAttack === "warhorse") state.kicked = hero.swings
    if (kind === "swing" && state.heavySwing === hero.swings)
      tellAt(run, "joust", 0.45)
    if (kind === "swing") state.fork = state.fork.filter((id) => id !== foe.id)
    if (kind !== "knack" || !isOnLance(state, foe)) return
    if (canFork(run, state, foe)) putOnFork(state, foe)
    foe.vy = Math.min(foe.vy, -RIDE_UP / Math.max(1, kindOf(foe.kind).weight))
    gainShoe(state)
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
    state.danger = -BREATHER
    state.hasDodged = false
    if (!isGalloping(state)) {
      calmDown(state, run)
      return
    }
    const last = events.pop()
    if (last?.type !== "heroHurt") return
    const damage = Math.ceil(last.damage * HARDENED)
    // What spared it the last of its health still does.
    const least = Math.min(1, hero.health)
    hero.health = Math.max(least, state.health - damage)
    events.push({ ...last, damage })
    if (hero.health === 0) return
    startMove(hero, "free")
    hero.vx = state.going
    hero.vy = 0
  },
  enteredRoom(state) {
    state.ridden = []
    state.fork = []
    state.roundFrom = 0
    state.shoes = Math.max(1, state.shoes)
  },
}
