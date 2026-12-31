import { isAtTrick } from "@/src/sim/champions/champion"
import type { Foe } from "@/src/sim/foes/foe"
import { ownStats } from "@/src/sim/heirs"
import { bounce, type Hero, startMove } from "@/src/sim/hero"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { sendBack } from "@/src/sim/shotWays"
import { burst, ON_FLOOR } from "@/src/sim/stepShots"
import { hitIn, hitProp } from "@/src/sim/hits"
import { awayFrom } from "@/src/sim/strike"
import { ringBack } from "@/src/sim/tricks"
import { wardsOff } from "./bell/charge"
import {
  gain,
  middleOf,
  type Place,
  speedOf,
  STEADY_WEIGHT,
  stun,
  tell,
} from "./bell/light"
import type { Blow, BlowKind, Harm, Knack } from "./knack"

/*
 * The bellguard's bell. He ducks into it, and nothing gets through. What hits it in
 * the first moment makes it ring: that stuns what is near, turns shots back and gives
 * him light. What hits it later knocks it over his eyes. He spends the light on a toll
 * of the bell, on the third of his blows, or on a charge: see `bell/charge.ts`.
 */

export { MOST_TOLLS, TOLL_STEPS } from "./bell/light"

export type BellguardKnack = {
  of: "bellguard"
  /** Where the bell is: on his head, over all of him, or over his eyes. */
  bell: "worn" | "down" | "over"
  /** For how many steps it has been there. */
  bellSteps: number
  /** Steps until he can duck again. */
  rest: number
  /** The safe steps he had when he ducked. The bell guards him meanwhile. */
  safeSteps: number
  /** How fast he falls. */
  fall: number
  /** What the bell has caught in this step, and whether that was a blow. */
  caught: { isBlow: boolean; isSpiky: boolean } | null
  /** How much light he has, one for each thing caught, and for how many steps. */
  tolls: number
  tollSteps: number
  /** The blow that they went into. It may hit more than one foe. */
  mighty: { key: string; from: number; tolls: number; hasRung: boolean } | null
  /** Where that blow rings at the end of this step, and how far. */
  echo: (Place & { reach: number }) | null
  /** Whom this charge has met, whom it pushes, and whom it breaks just now, by number. */
  rammed: number[]
  pushed: number[]
  breaking: number | null
  /** All that is hit just now is hit by a toll. */
  isTolling: boolean
}

/** For how long the bell rings, from the step in which he ducks. */
export const RING_WITHIN = 11
/** He is in it for so long at least, and at most. */
const LEAST_STEPS = 15
const MOST_STEPS = 45
/** Until he can duck again. The bell is no place to live in. A ring frees him at once. */
const REST_STEPS = 30
/** For so long he stumbles about, and nothing hurts him at first. */
export const OVER_STEPS = 48
const OVER_SAFE_STEPS = 34
const OVER_SPEED = 0.35
const KNOCK_BACK = 9
const KNOCK_UP = 13

const RING_REACH = 260
/** A helm that answers does so to what it has caught, too, but it hurts less. */
const RINGS_BACK = 0.5
const RING_FREEZE = 8
const RING_SAFE_STEPS = 12
const STUN_STEPS = 64
/** What is turned back flies at least this fast. */
const TURNED_SPEED = 17
/** And hits so much harder than it would have hit him. */
const TURNED_DAMAGE = 1.1

/** How much harder a blow is by how much light goes into it. */
export const MIGHT = [1, 1.3, 1.6, 2]
/** After a ring he answers: his next blow is the third, if it comes so soon. */
const ANSWER_STEPS = 45
/** How far a toll gets, and what it does as a part of a blow, by the light in it. */
export const TOLL_REACH = [0, 230, 320, 430]
export const TOLL_DAMAGE = [0, 0.7, 1.4, 2.2]
const TOLL_PUSH = 1.5
const TOLL_FREEZE = 9
const TOLL_SAFE_STEPS = 16
const MIGHTY_PUSH = 1.6
const MIGHTY_FREEZE = 10
const PECKS_STEPS = 30
/** The third is heard in all of the room. */
const ECHO_REACH = [0, 0, 230, 4000]

/** A bell that comes down this fast tolls. */
const DONG_FALL = 14
const DONG_REACH = 170
const DONG_STUN_STEPS = 26

/** It slides while he has this much of his running speed, and bowls with this. */
const SLIDES_FROM = 0.5
const BOWLS_FROM = 0.68
/** Who is bowled over flies ahead of the bell. */
const BOWLED_STEPS = 50
const BOWL_PUSH = 11
const BOWL_UP = 9
const BOWL_FREEZE = 4

/** What is left of his speed in the bell: it slides if he is fast. */
const SLIDE = 0.96
const STOP = 0.8
const AIR = 0.985
/** The bell is heavy: it ends a jump, and pulls him down. */
export const DUCK_RISE = 5
export const DUCK_WEIGHT = 0.8

const farFrom = (a: Place, b: Place) => Math.hypot(a.x - b.x, a.y - b.y)

const moveBell = (state: BellguardKnack, bell: BellguardKnack["bell"]) => {
  state.bell = bell
  state.bellSteps = 0
}

const duck = (state: BellguardKnack, run: Run) => {
  const { hero } = run
  hero.spellWait = 0
  hero.attackWait = 0
  hero.vy = Math.max(hero.vy, -DUCK_RISE)
  hero.isJumping = false
  // A dash that has only just begun is as fast as any.
  if (hero.move === "dash") hero.vx = hero.facing * run.stats.dashSpeed
  state.safeSteps = hero.safeSteps
  hero.safeSteps = 0
  moveBell(state, "down")
  startMove(hero, "knack")
  tell(run, "duck", 0)
}

/** The bell comes up again, and he is as safe as if he had not ducked. */
const rise = (state: BellguardKnack, run: Run) => {
  run.hero.safeSteps = Math.max(run.hero.safeSteps, state.safeSteps)
  state.rest = REST_STEPS
  moveBell(state, "worn")
  startMove(run.hero, "free")
  tell(run, "rise", 0)
}

/** Sends a shot at the nearest foe, or back to where it came from. */
const turnBack = (run: Run, shot: Shot) => {
  const from = middleOf(shot)
  const [target] = run.rooms[run.at].foes
    .map(middleOf)
    .sort((a, b) => farFrom(a, from) - farFrom(b, from))
  const way = target
    ? { x: target.x - from.x, y: target.y - from.y }
    : { x: -shot.vx || run.hero.facing, y: -shot.vy }
  // What a sword can send back as well goes back as hard, and no harder.
  if (!sendBack(run, shot, way.x < 0 ? -1 : 1)) shot.damage *= TURNED_DAMAGE
  const speed = Math.max(TURNED_SPEED, Math.hypot(shot.vx, shot.vy))
  if (ON_FLOOR.includes(shot.look)) way.y = 0
  const far = Math.hypot(way.x, way.y) || 1
  shot.vx = (way.x / far) * speed
  shot.vy = (way.y / far) * speed
  shot.gravity = 0
  shot.age = 0
  shot.isFriendly = true
  shot.seeks = !ON_FLOOR.includes(shot.look)
  delete shot.lasts
  delete shot.drift
  delete shot.waits
  delete shot.goesOn
}

/** Burning wax can only be put out, and a sound be silenced. */
const sendOff = (run: Run, shot: Shot) => {
  if (shot.look === "puddle" || shot.look === "knell") burst(run, shot)
  else turnBack(run, shot)
}

const ringOut = (run: Run, from: Place, reach: number) => {
  const room = run.rooms[run.at]
  for (const foe of room.foes) {
    if (farFrom(middleOf(foe), from) - foe.width / 2 > reach) continue
    if (foe.isWarded) {
      foe.isWarded = false
      run.events.push({ type: "wardBroke", ...middleOf(foe) })
    }
    stun(foe, from, STUN_STEPS)
  }
  for (const shot of run.shots) {
    if (shot.isFriendly || farFrom(middleOf(shot), from) > reach) continue
    sendOff(run, shot)
  }
  for (const prop of room.props) {
    if (prop.kind === "jar" && farFrom(prop, from) < reach) hitProp(run, prop)
  }
}

/** A blow was caught in time. */
const ring = (
  state: BellguardKnack,
  run: Run,
  { isBlow, isSpiky }: NonNullable<BellguardKnack["caught"]>,
) => {
  const { hero, stats, events } = run
  if (isBlow) ringBack(run, RINGS_BACK)
  ringOut(run, middleOf(hero), RING_REACH)
  moveBell(state, "worn")
  startMove(hero, "free")
  hero.dashes = stats.dashes
  hero.dashRest = 0
  hero.airJumps = stats.airJumps
  hero.safeSteps = Math.max(hero.safeSteps, RING_SAFE_STEPS)
  if (isSpiky || !hero.isGrounded) bounce(hero, stats, events)
  run.freeze = Math.max(run.freeze, RING_FREEZE)
  tell(run, "ring", 0.4)
  // Spikes are always there. They would be light for nothing.
  if (!isSpiky) gain(state, run)
  hero.chain = 2
  hero.chainLeft = ANSWER_STEPS
}

/** He strikes the bell from within, with all the light that he has. */
const toll = (state: BellguardKnack, run: Run) => {
  const { hero } = run
  const { tolls } = state
  const at = middleOf(hero)
  const reach = TOLL_REACH[tolls]
  const around = {
    left: at.x - reach,
    right: at.x + reach,
    top: at.y - reach,
    bottom: at.y + reach,
  }
  const damage = ownStats(run).damage * TOLL_DAMAGE[tolls]
  state.isTolling = true
  hitIn(run, around, () => damage, {
    kind: "knack",
    struck: [],
    wayTo: awayFrom(hero),
    pushTo: () => TOLL_PUSH,
  })
  state.isTolling = false
  ringOut(run, at, reach)
  state.tolls = 0
  rise(state, run)
  hero.safeSteps = Math.max(hero.safeSteps, TOLL_SAFE_STEPS)
  run.freeze = Math.max(run.freeze, TOLL_FREEZE)
  tell(run, `tolled ${tolls}`, 0.3 + 0.2 * tolls)
}

/** Where on the bell something hits it. */
const sideOf = (hero: Hero, { fromX, by }: Harm): Place => {
  const { x, y } = middleOf(hero)
  if (by === "spikes") return { x, y: hero.y }
  return { x: x + (fromX < x ? -1 : 1) * hero.width * 0.7, y }
}

const knock = (state: BellguardKnack, run: Run, harm: Harm) => {
  const { hero, stats } = run
  const { fromX, by } = harm
  tell(run, "knocked", 0.3, sideOf(hero, harm))
  hero.vx = ((hero.x < fromX ? -1 : 1) * KNOCK_BACK) / stats.weight
  if (by === "spikes") hero.vy = -KNOCK_UP
  hero.safeSteps = OVER_SAFE_STEPS
  state.tolls = 0
  moveBell(state, "over")
  run.freeze = Math.max(run.freeze, RING_FREEZE / 2)
}

/** A bell that slides fast goes through whoever isn't too heavy, unless it strikes. */
const canBowl = ({ hero, stats }: Run, foe: Foe) =>
  Math.abs(hero.vx) > stats.speed * BOWLS_FROM &&
  foe.mood !== "strike" &&
  !isAtTrick(foe) &&
  kindOf(foe.kind).weight < STEADY_WEIGHT

const bowl = (run: Run, foe: Foe) => {
  const { hero } = run
  stun(foe, hero, BOWLED_STEPS)
  foe.vx = speedOf(foe, hero.vx + Math.sign(hero.vx) * BOWL_PUSH)
  foe.vy = speedOf(foe, -BOWL_UP)
  run.freeze = Math.max(run.freeze, BOWL_FREEZE)
  tell(run, "bowled", 0.2, middleOf(foe))
}

const canDuck = ({ rest, bell }: BellguardKnack, { move, spellWait }: Hero) =>
  spellWait > 0 && rest === 0 && bell === "worn" && move !== "hurt"

const CHARGED: readonly BlowKind[] = ["swing", "plunge", "slam", "throw"]

/**
 * All that one swing hits belongs to one blow, and so does all at once. What is
 * thrown is one blow on both its ways.
 */
const keyOf = ({ hero, step }: Run, { kind }: Blow) =>
  kind === "swing" || kind === "throw"
    ? `${kind} ${hero.swings}`
    : `${kind} ${step}`

/** With his own sword only the third blow spends the light. */
const savesLight = ({ hero, stats }: Run, { kind }: Blow) =>
  stats.ownAttack === "bellguard" &&
  (kind === "swing" ? hero.move === "swing" && hero.chain !== 3 : true)

/** Whether the last mighty blow still goes on. */
const goesOn = ({ mighty }: BellguardKnack, run: Run, blow: Blow) => {
  if (!mighty) return false
  // Pecks are so small that as many count as one as there is time for.
  const isPeck = run.stats.repeats && blow.kind === "swing"
  if (isPeck && run.step - mighty.from < PECKS_STEPS) return true
  return mighty.key === keyOf(run, blow)
}

export const bellguard: Knack<BellguardKnack> = {
  create: () => ({
    of: "bellguard",
    bell: "worn",
    bellSteps: 0,
    rest: 0,
    safeSteps: 0,
    fall: 0,
    caught: null,
    tolls: 0,
    tollSteps: 0,
    mighty: null,
    echo: null,
    rammed: [],
    pushed: [],
    breaking: null,
    isTolling: false,
  }),

  step(state, run) {
    const { hero } = run
    state.bellSteps += 1
    state.rest = Math.max(0, state.rest - 1)
    state.safeSteps = Math.max(0, state.safeSteps - 1)
    state.fall = hero.vy
    if (state.tolls > 0) {
      state.tollSteps -= 1
      if (state.tollSteps <= 0) {
        state.tolls = 0
        tell(run, "faded", 0)
      }
    }
    if (canDuck(state, hero)) duck(state, run)
    const { bell, bellSteps } = state
    if (bell === "down" && hero.attackWait > 0) {
      // Without light he strikes as soon as the bell can come up.
      if (state.tolls > 0) {
        hero.attackWait = 0
        toll(state, run)
      } else if (bellSteps >= LEAST_STEPS) rise(state, run)
      else hero.attackWait = Math.max(hero.attackWait, 2)
    } else if (bell === "down") {
      const isLetGo = !hero.held.spell && bellSteps >= LEAST_STEPS
      if (isLetGo || bellSteps >= MOST_STEPS) rise(state, run)
    }
    if (bell === "over" && bellSteps >= OVER_STEPS) rise(state, run)
  },

  move({ bell }, { hero, stats }) {
    if (bell === "over") {
      const way = Number(hero.held.right) - Number(hero.held.left)
      hero.vx += (way * stats.speed * OVER_SPEED - hero.vx) * 0.2
      return
    }
    const isFast = Math.abs(hero.vx) > stats.speed * SLIDES_FROM
    hero.vx *= hero.isGrounded ? (isFast ? SLIDE : STOP) : AIR
    if (!hero.isGrounded) hero.vy += DUCK_WEIGHT
  },

  takes(state, run, harm) {
    const { by } = harm
    const foe = typeof by === "object" && "foe" in by ? by.foe : null
    // Whoever is stunned can't hurt him.
    if (foe && foe.stunSteps > 0) return true
    if (wardsOff(state, run, harm)) return true
    if (state.bell !== "down") return false
    if (state.caught) return true
    if (state.bellSteps >= RING_WITHIN) {
      if (foe && canBowl(run, foe)) bowl(run, foe)
      else knock(state, run, harm)
      return true
    }
    const isSpiky = by === "spikes"
    // Whoever is only run into has struck no blow.
    const isBlow = foe ? foe.mood === "strike" : !isSpiky
    state.caught = { isBlow, isSpiky }
    tell(run, "caught", 0, sideOf(run.hero, harm))
    if (typeof by === "object" && "shot" in by) sendOff(run, by.shot)
    return true
  },

  hurt(state) {
    state.tolls = Math.max(0, state.tolls - 1)
  },

  landed(state, run) {
    if (state.bell !== "down" || state.fall < DONG_FALL) return
    const { hero } = run
    for (const foe of run.rooms[run.at].foes) {
      const away = farFrom(middleOf(foe), middleOf(hero)) - foe.width / 2
      if (away < DONG_REACH) stun(foe, hero, DONG_STUN_STEPS)
    }
    tell(run, "dong", 0.35, hero)
  },

  strike(state, run, blow) {
    if (blow.kind === "knack") {
      blow.isMighty ||= state.isTolling || state.breaking === blow.foe.id
      return
    }
    if (!CHARGED.includes(blow.kind) || savesLight(run, blow)) return
    if (!goesOn(state, run, blow)) {
      state.mighty = null
      if (state.tolls === 0) return
      const key = keyOf(run, blow)
      const { tolls } = state
      state.mighty = { key, from: run.step, tolls, hasRung: false }
      state.tolls = 0
    }
    if (!state.mighty) return
    blow.damage *= MIGHT[state.mighty.tolls]
    blow.push *= MIGHTY_PUSH
    blow.isMighty = true
    blow.isOfKnack = true
  },

  hit(state, run, blow) {
    const { mighty } = state
    if (!mighty || mighty.hasRung || !blow.isMighty) return
    mighty.hasRung = true
    const at = middleOf(blow.foe)
    run.freeze = Math.max(run.freeze, MIGHTY_FREEZE)
    tell(run, `mighty ${mighty.tolls}`, 0.3 + 0.2 * mighty.tolls, at)
    const reach = ECHO_REACH[mighty.tolls]
    if (reach > 0) state.echo = { ...at, reach }
  },

  after(state, run) {
    const { caught, echo } = state
    state.caught = null
    state.echo = null
    if (caught) ring(state, run, caught)
    if (echo) ringOut(run, echo, echo.reach)
  },

  enteredRoom(state) {
    state.caught = null
    state.echo = null
  },
}
