import { type Box, boxOf, middleOf, overlaps } from "@/src/sim/body"
import { daze } from "@/src/sim/champions/bearing"
import { FOE_GRAVITY, type Foe, foeWith } from "@/src/sim/foes/foe"
import { type Hero, lateWay, startMove } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { burst, cutShots } from "@/src/sim/stepShots"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import { STUN_BRAKING } from "@/src/sim/heroes/knacks/yarn/tug"
import { hang } from "./hang"
import { isSmoked } from "./smoke"
import {
  type BeekeeperKnack,
  type Bee,
  type Flung,
  IN_SMOKE,
  setTask,
  tell,
} from "./bee"

/*
 * What bees carry: the foe that they are on, or their keeper as she dashes.
 */

export type Lift = {
  /** The number of the foe, or null if it is their keeper. */
  foe: number | null
  steps: number
  /** When they are too tired to go on. */
  until: number
}

const LIFT_REST = 20

/** They get hold of it first, which is seen before it flies. */
export const GRIP_STEPS = 6
const LIFT_STEPS = 60
const LIFT_STEPS_PER_BEE = 18
const LIFT_SPEED = 23
/** Where a foe hangs, from its keeper's feet to its middle. */
const HELD_AHEAD = 120
const HELD_UP = 190
const HELD_HIGH = 240
const HELD_LOW = 60

export const FLING_SPEED = 30
export const FLING_STEPS = 26
/** With no arrow up or down, it goes ahead and down. */
const FLING_DOWN = 0.75
/** What a flung foe takes and deals, in stings: more for each that flings it. */
const FLING_STINGS = 5
const FLING_STINGS_PER_BEE = 1.5
/** So far to each side of it, it hits all where it comes down. */
export const CRASH_ASIDE = 110
/** For how long it lies there and sees stars. */
const CRASH_DAZE = 34

/** They have her off the ground at once, and a tap of the key is a hop. */
const TAKE_OFF = { vx: 15, vy: -9 }
const LEAST_FLIGHT = 9

/** They whirl about her as they take her up, and nothing gets through. */
export const isWhirled = ({ lift }: BeekeeperKnack) =>
  lift?.foe === null && lift.steps <= LEAST_FLIGHT
const FLY_STEPS = 14
const FLY_STEPS_PER_BEE = 8
const FLY_SPEED = 11
const FLY_UP = 13
const FLY_TURN = 0.3

const isOn = (run: Run, { task, foe: id }: Bee, foe: Foe) =>
  (id === foe.id || (id === IN_SMOKE && isSmoked(run, foe))) &&
  (task === "out" || task === "sting")

/** The foe that most of them are on, of those that they can carry. */
const lightest = ({ bees }: BeekeeperKnack, run: Run): Foe | undefined => {
  const count = (foe: Foe) => bees.filter((bee) => isOn(run, bee, foe)).length
  return run.rooms[run.at].foes
    .filter((foe) => foe.safeSteps === 0 && !isHeavy(foe) && count(foe) > 0)
    .sort((a, b) => count(b) - count(a))[0]
}

const carriers = ({ bees }: BeekeeperKnack) =>
  bees.filter(({ task }) => task === "carry")

export const letGo = (state: BeekeeperKnack) => {
  const isHers = state.lift?.foe === null
  state.lift = null
  for (const bee of carriers(state)) {
    if (isHers) bee.task = "home"
    else setTask(bee, "home")
  }
}

/** The foe that most of them are on, if that is too heavy for them. */
const heaviest = ({ bees }: BeekeeperKnack, run: Run): Foe | undefined => {
  const count = (foe: Foe) =>
    bees.filter((bee) => bee.task === "sting" && isOn(run, bee, foe)).length
  return run.rooms[run.at].foes
    .filter((foe) => count(foe) > 0)
    .sort((a, b) => count(b) - count(a))[0]
}

/** They come home, and those that are on a foe strike it as one first. */
const callHome = (state: BeekeeperKnack, run: Run) => {
  const { hero } = run
  const foe = heaviest(state, run)
  const all = state.bees.filter(
    (bee) => !!foe && bee.task === "sting" && isOn(run, bee, foe),
  )
  for (const bee of state.bees) {
    if (all.includes(bee)) setTask(bee, "called")
    else if (bee.task !== "down" && bee.task !== "home") setTask(bee, "home")
  }
  if (foe) state.swoop = { foe: foe.id, steps: 0, bees: all.length }
  const at = { x: hero.x, y: hero.y - hero.height }
  tell(run, foe ? "called" : "whistle", at)
}

/** The key was pressed: they lift the foe that they are on, or strike it and come home. */
export const tryLift = (state: BeekeeperKnack, run: Run) => {
  const { hero } = run
  if (hero.spellWait === 0 || hero.spellRest > 0) return
  if (state.lift || state.swoop) return
  if (hero.move === "hurt" || hero.move === "plunge") return
  hero.spellWait = 0
  hero.spellRest = LIFT_REST
  const { bees } = state
  const foe = lightest(state, run)
  if (!foe) {
    callHome(state, run)
    return
  }
  const all = bees.filter((bee) => bee.task === "home" || isOn(run, bee, foe))
  for (const bee of all) {
    bee.foe = foe.id
    setTask(bee, "carry")
  }
  const until = LIFT_STEPS + LIFT_STEPS_PER_BEE * all.length
  state.lift = { foe: foe.id, steps: 0, until }
  tell(run, "lift", middleOf(foe))
}

const nearestOut = ({ bees }: BeekeeperKnack, { hero }: Run): Bee[] => {
  const awayOf = ({ x, y }: Bee) => Math.hypot(x - hero.x, y - hero.y)
  return bees
    .filter(({ task }) => task === "out" || task === "sting")
    .sort((a, b) => awayOf(a) - awayOf(b))
    .slice(0, 1)
}

/** The dash key: they lift her for as long as it is held. */
export const tryFly = (state: BeekeeperKnack, run: Run) => {
  const { hero } = run
  if (hero.move !== "dash" || state.lift) return
  const home = state.bees.filter(({ task }) => task === "home")
  // None of them lets her fall: then the one that is nearest drops all else.
  if (home.length === 0) home.push(...nearestOut(state, run))
  if (home.length === 0) return
  for (const bee of home) {
    bee.foe = -1
    // Who had settled with her still is.
    if (bee.task === "home") bee.task = "carry"
    else setTask(bee, "carry")
  }
  const until = FLY_STEPS + FLY_STEPS_PER_BEE * home.length
  state.lift = { foe: null, steps: 0, until }
  hero.facing = lateWay(hero) || hero.facing
  startMove(hero, "knack")
  hero.vx = hero.held.up ? hero.vx : hero.facing * TAKE_OFF.vx
  hero.vy = TAKE_OFF.vy
  tell(run, "carry", middleOf(hero))
}

/** Has a foe go this far in this step, whatever it wants itself. */
export const shove = (foe: Foe, vx: number, vy: number) => {
  // No blow breaks off what it can't do anyway, and its touch does no harm.
  daze(foe, 2, "rest")
  foe.dazedSteps = Math.max(foe.dazedSteps, 2)
  foe.vx = vx / STUN_BRAKING
  foe.vy = kindOf(foe.kind).flies ? vy / STUN_BRAKING : vy - FOE_GRAVITY
}

/** What it takes and deals if so many of them have a hand in it. */
export const flingDamage = ({ stats }: Run, bees: number) =>
  stats.beeDamage * (FLING_STINGS + FLING_STINGS_PER_BEE * bees)

/** Which way a foe would be flung now, by the arrows that are held. */
export const flingWay = ({ held, facing }: Hero) => {
  const aside = Number(held.right) - Number(held.left)
  const down = Number(held.down) - Number(held.up)
  const x = aside || (down === 0 ? facing : 0)
  const y = down || FLING_DOWN
  const long = Math.hypot(x, y)
  return { x: x / long, y: y / long }
}

const fling = (state: BeekeeperKnack, run: Run, foe: Foe) => {
  const { x, y } = flingWay(run.hero)
  state.flung = {
    foe: foe.id,
    steps: 0,
    vx: x * FLING_SPEED,
    vy: y * FLING_SPEED,
    highest: run.hero.y - HELD_HIGH,
    damage: flingDamage(run, carriers(state).length),
    struck: [foe.id],
  }
  letGo(state)
  tell(run, "fling", middleOf(foe))
}

const holdFoe = (state: BeekeeperKnack, run: Run, lift: Lift, foe: Foe) => {
  const { hero } = run
  if (lift.steps <= GRIP_STEPS) return
  if (!hero.held.spell) {
    if (!hang(state, run, foe)) fling(state, run, foe)
    return
  }
  if (lift.steps > lift.until) {
    if (hang(state, run, foe)) return
    letGo(state)
    tell(run, "tired", middleOf(foe))
    return
  }
  const { up, down } = hero.held
  const above = up ? HELD_HIGH : down ? HELD_LOW : HELD_UP
  const at = middleOf(foe)
  const x = (hero.x + hero.facing * HELD_AHEAD - at.x) * 0.25
  const y = (hero.y - above - at.y) * 0.25
  const part = Math.min(1, LIFT_SPEED / Math.max(1, Math.hypot(x, y)))
  shove(foe, x * part, y * part)
}

/** What carries on until the key is let go. It comes before foes move. */
export const stepLift = (state: BeekeeperKnack, run: Run) => {
  const { lift, flung } = state
  if (flung) {
    const foe = foeWith(run, flung.foe)
    // Nobody is to be thrown up to where she can't follow.
    if (foe && foe.y < flung.highest) flung.vy = Math.max(0, flung.vy)
    if (foe) shove(foe, flung.vx, flung.vy)
    else state.flung = null
  }
  if (!lift) return
  lift.steps += 1
  if (lift.foe === null) {
    if (run.hero.move !== "knack") letGo(state)
    return
  }
  const foe = foeWith(run, lift.foe)
  if (foe) holdFoe(state, run, lift, foe)
  else letGo(state)
}

/** They carry their keeper wherever she wants. */
export const flyKeeper = (state: BeekeeperKnack, run: Run) => {
  const { hero } = run
  const { lift } = state
  const { held } = hero
  const isOver =
    !lift || lift.steps > lift.until || carriers(state).length === 0
  const isLetGo = !held.dash && (lift?.steps ?? 0) > LEAST_FLIGHT
  if (isOver || isLetGo || hero.jumpWait > 0) {
    letGo(state)
    startMove(hero, "free")
    hero.vy *= 0.6
    return
  }
  const aside = Number(held.right) - Number(held.left)
  const down = Number(held.down) - Number(held.up)
  if (aside !== 0) hero.facing = aside > 0 ? 1 : -1
  hero.isGrounded = false
  hero.isJumping = false
  const late = lateWay(hero)
  if (late !== 0) hero.vx = late * Math.abs(hero.vx)
  // The first pull at her collar takes her where she looked.
  const isPulled = aside === 0 && lift.steps <= LEAST_FLIGHT
  if (!isPulled) hero.vx += (aside * FLY_SPEED - hero.vx) * FLY_TURN
  // They rise a little by themselves.
  hero.vy += ((down === 0 ? -0.3 : down) * FLY_UP - hero.vy) * FLY_TURN
}

/** It hits all in this box that it hasn't hit yet. */
const strikeAll = (run: Run, flung: Flung, box: Box) => {
  for (const other of run.rooms[run.at].foes) {
    if (flung.struck.includes(other.id) || !overlaps(box, boxOf(other)))
      continue
    flung.struck.push(other.id)
    const way = flung.vx < 0 ? -1 : 1
    hurtFoe(run, other, flung.damage, way, { kind: "knack" })
    if (isHeavy(other)) flung.steps = FLING_STEPS
  }
}

const crash = (state: BeekeeperKnack, run: Run, foe: Foe, flung: Flung) => {
  tell(run, "crash", { x: foe.x, y: foe.y }, 0.3)
  const { left, right, top, bottom } = boxOf(foe)
  const around = { left: left - CRASH_ASIDE, right: right + CRASH_ASIDE }
  strikeAll(run, flung, { ...around, top, bottom })
  state.flung = null
  hurtFoe(run, foe, flung.damage, flung.vx < 0 ? 1 : -1, { kind: "knack" })
  foe.dazedSteps = CRASH_DAZE
}

/** A foe that is flung hits all that is in its way, until something stops it. */
const stepFlung = (state: BeekeeperKnack, run: Run) => {
  const { flung } = state
  const foe = flung && foeWith(run, flung.foe)
  if (!flung || !foe) return
  flung.steps += 1
  strikeAll(run, flung, boxOf(foe))
  const isStopped =
    foe.hitWall ||
    foe.isGrounded ||
    (flung.steps > 2 && foe.y === foe.wasY && flung.vy !== 0)
  if (isStopped || flung.steps >= FLING_STEPS) crash(state, run, foe, flung)
}

/** What they carry is in the way of what flies, and they are in the air. */
const shield = (state: BeekeeperKnack, run: Run) => {
  const { lift } = state
  if (lift?.foe === null && lift.steps > GRIP_STEPS) {
    for (const bee of carriers(state)) cutShots(run, boxOf(bee))
  }
  const isHeld = lift && lift.steps > GRIP_STEPS
  const foe = foeWith(run, state.hung?.foe ?? (isHeld ? lift.foe : null))
  if (!foe) return
  for (const shot of run.shots) {
    if (shot.isFriendly || !overlaps(boxOf(foe), boxOf(shot))) continue
    burst(run, shot)
    hurtFoe(run, foe, shot.damage, shot.vx < 0 ? -1 : 1, { kind: "knack" })
  }
}

export const afterLift = (state: BeekeeperKnack, run: Run) => {
  stepFlung(state, run)
  shield(state, run)
}
