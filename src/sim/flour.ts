import {
  type Body,
  type Box,
  boxOf,
  createBody,
  type Direction,
  holdStill,
} from "./body"
import type { Foe } from "./foes/foe"
import { type Grid, isStoneAt } from "./grid"
import { refresh, startMove } from "./hero"
import { hurtFoe } from "./hurt"
import { boxOfProp } from "./props"
import type { Shot } from "./shots"
import type { Run } from "./state"
import { heftOf } from "./champions/bearing"
import { blowOnPan } from "./furniture/greatScales"
import { STEADY_WEIGHT } from "./heroes/knacks/bell/light"
import { takeDown } from "./record"
import { boxesOf, kindOf } from "./stepFoes"
import { hitProp } from "./hits"
import { cutShots } from "./stepShots"
import { ownStats } from "./ringers"
import { isWaiting } from "./heroes/styles/miller"

/*
 * Flour that hangs in the air. It slows what is in it, and a spark sets it off.
 */

type Place = Readonly<{ x: number; y: number }>

export type Cloud = Body & {
  /** Its own number, so that each looks like itself. */
  id: number
  /** From its middle, which is its `x` and `y`, to its edge. */
  reach: number
  /** How far it is still to spread. */
  fullReach: number
  /** For how many steps it has hung there. */
  age: number
  /** Steps until it goes up, if it is lit. */
  fuse: number | null
  /** A full blow has lit it, so it goes up harder and further. */
  isGreat: boolean
  /** The foe that it sticks to, by number, if a find has it stick. */
  on: number | null
  /** For how many steps it has tickled somebody's nose, if there is pepper in it. */
  tickled: number
}

/** How many handfuls he can have on him. */
export const HANDFULS = 3
/** How far a handful spreads, and what it is as it leaves the hand. */
const CLOUD_REACH = 100
const FIRST_REACH = 30
const SPREADING = 0.16
/** What is left of its speed in each step: it soon hangs still. */
const DRAG = 0.88
/** It doesn't sink into the ground: it rises this fast until it is clear of it. */
const BILLOWING = 2.6
/** After so many steps it has settled, and is gone. */
export const CLOUD_STEPS = 420
/** Before that it thins out, and then is only seen. */
export const THIN_STEPS = 40

/** From the spark to the boom: long enough to get out of it, or into it. */
export const FUSE_STEPS = 16
/** A cloud that goes up lights those that touch it, and they burn faster. */
const NEXT_FUSE_STEPS = 6
/** How far a boom gets, as a part of the cloud, and what it does to foes. */
const BOOM_PART = 1.3
export const BOOM_REACH = CLOUD_REACH * BOOM_PART
/** How strongly a whole one is felt. That of a smaller cloud is less. */
export const BOOM_FORCE = 0.35
const BOOM_DAMAGE = 0.5
/** What a great one is worth, and how much further it gets. */
const GREAT = { damage: 2.4, reach: 1.35 }
const BOOM_FREEZE = 3
/** How fast it throws a hero that stands in its middle, or at its edge. */
const THROWN = { middle: 29, edge: 17 }
/** It throws a little upwards, or it would only push along the floor. */
const LIFT = 60
/** Two at once don't throw it much faster. */
const FASTEST = 32
/** Nothing hurts the hero until it has left the place. */
const CARRIED_STEPS = 14

export const createCloud = (
  id: number,
  { x, y, vx, vy }: Place & { vx: number; vy: number },
  fullReach = CLOUD_REACH,
): Cloud => ({
  ...createBody(x, y, 0, 0),
  vx,
  vy,
  id,
  reach: FIRST_REACH,
  fullReach,
  age: 0,
  fuse: null,
  isGreat: false,
  on: null,
  tickled: 0,
})

const farFrom = ({ x, y }: Place, box: Box) =>
  Math.hypot(
    Math.max(box.left - x, 0, x - box.right),
    Math.max(box.top - y, 0, y - box.bottom),
  )

const isThick = ({ age }: Cloud) => age < CLOUD_STEPS - THIN_STEPS

const tell = (run: Run, { x, y }: Place, what: string, force: number) =>
  run.events.push({ type: "knack", hero: "miller", what, force, x, y })

/** The flour that hangs in the hero's room, if it has thrown any. */
const flourIn = ({ hero }: Run): readonly Cloud[] =>
  hero.knack?.of === "miller" ? hero.knack.clouds : []

/** Whether something is slowed by flour, if any of these is part of it. */
const areInFlour = (run: Run, boxes: readonly Box[]): boolean =>
  flourIn(run).some(
    (cloud) =>
      isThick(cloud) && boxes.some((box) => farFrom(cloud, box) < cloud.reach),
  )
export const isShotInFlour = (run: Run, shot: Shot) =>
  areInFlour(run, [boxOf(shot)])
export const isFoeInFlour = (run: Run, foe: Foe) =>
  areInFlour(run, boxesOf(foe))

/** Shots are this fast in it, and foes take two steps for each of theirs. */
export const FLOUR_PACE = 0.5

/** Takes away all flour that a foe stands in. */
const clearAround = ({ hero }: Run, foe: Foe) => {
  if (hero.knack?.of !== "miller") return
  hero.knack.clouds = hero.knack.clouds.filter((cloud) =>
    boxesOf(foe).every((box) => farFrom(cloud, box) >= cloud.reach),
  )
}

/** Stops a foe that is in flour halfway through its step. */
export const slowInFlour = (run: Run, foe: Foe) => {
  if (!isFoeInFlour(run, foe)) return
  if (kindOf(foe.kind).inhales?.(foe, run)) {
    clearAround(run, foe)
    return
  }
  // Halfway out of a wall is still in it.
  const part = foe.hitWall ? 0 : 0.5
  foe.lag = { x: (foe.x - foe.wasX) * part, y: (foe.y - foe.wasY) * part }
  foe.x -= foe.lag.x
  foe.y -= foe.lag.y
}

/** Lets it do the other half, if it has one to do. Then that is all it does. */
export const lagsInFlour = (foe: Foe): boolean => {
  if (!foe.lag) return false
  holdStill(foe)
  foe.x += foe.lag.x
  foe.y += foe.lag.y
  foe.lag = null
  return true
}

const light = (run: Run, cloud: Cloud, fuse: number, isGreat = false) => {
  if (!isThick(cloud)) return
  cloud.isGreat ||= isGreat
  if (cloud.fuse === null) {
    tell(run, cloud, "kindle", 0)
  }
  cloud.fuse = Math.min(cloud.fuse ?? fuse, fuse)
}

/** Sets off this one alone. */
export const lightCloud = (run: Run, cloud: Cloud) =>
  light(run, cloud, FUSE_STEPS)

/** Sets off the clouds that sparks fall into here. */
export const kindle = (
  run: Run,
  clouds: readonly Cloud[],
  sparks: Box,
  isGreat = false,
) => {
  for (const cloud of clouds) {
    if (farFrom(cloud, sparks) < cloud.reach) {
      light(run, cloud, FUSE_STEPS, isGreat)
    }
  }
}

/** How fast a shove sends a cloud off. */
const WAFTED = 28

/** Pushes the clouds on that are here, also one that is lit already. */
export const waft = (
  run: Run,
  clouds: readonly Cloud[],
  box: Box,
  way: Direction,
) => {
  for (const cloud of clouds) {
    if (farFrom(cloud, box) >= cloud.reach) continue
    // The shove goes on for some steps, and is heard once.
    if (cloud.vx * way < WAFTED / 2) tell(run, cloud, "waft", 0)
    cloud.vx = way * WAFTED
  }
}

/** Whether there is no wall between two places. */
const isOpen = (grid: Grid, from: Place, to: Place) => {
  const count = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 20)
  for (let i = 1; i < count; i += 1) {
    const part = i / count
    const x = from.x + (to.x - from.x) * part
    const y = from.y + (to.y - from.y) * part
    if (isStoneAt(grid, x, y)) return false
  }
  return true
}

const middleOf = ({ left, right, top, bottom }: Box): Place => ({
  x: (left + right) / 2,
  y: (top + bottom) / 2,
})

/** How far it will get when it goes up. */
export const boomReach = ({ reach, isGreat }: Cloud) =>
  reach * BOOM_PART * (isGreat ? GREAT.reach : 1)

/** Throws the hero away from a boom. It does it no harm. */
const carry = (run: Run, from: Place, reach: number) => {
  const { hero, stats } = run
  const isHeld = isWaiting(run)
  const to = middleOf(boxOf(hero))
  const x = to.x - from.x
  const y = to.y - from.y - LIFT
  const far = Math.hypot(x, y) || 1
  const part = Math.min(1, Math.hypot(x, y + LIFT) / reach)
  const speed = THROWN.middle + (THROWN.edge - THROWN.middle) * part
  hero.vx += (x / far) * speed
  hero.vy = Math.min(hero.vy, 0) * 0.4 + (y / far) * speed
  const fast = Math.max(1, Math.hypot(hero.vx, hero.vy) / FASTEST)
  hero.vx /= fast
  hero.vy /= fast
  hero.isGrounded = false
  hero.isJumping = false
  hero.coyote = 0
  hero.safeSteps = Math.max(hero.safeSteps, CARRIED_STEPS)
  refresh(hero, stats)
  // The turning stone just comes along, and so does the one that he holds back.
  if (hero.move !== "knack" && !isHeld) startMove(hero, "free")
}

/**
 * Whoever is too heavy to be thrown by it has the whole of it in the face, if it goes up
 * in the middle of an attack.
 */
const isCaughtAtIt = (foe: Foe) =>
  foe.mood === "strike" && heftOf(foe) >= STEADY_WEIGHT

/** Tells whether it has carried the hero away. */
const goUp = (run: Run, clouds: readonly Cloud[], cloud: Cloud): boolean => {
  const { grid, foes, props } = run.rooms[run.at]
  const { x, y } = cloud
  const reach = boomReach(cloud)
  const isMet = (box: Box) =>
    farFrom(cloud, box) < reach && isOpen(grid, cloud, middleOf(box))
  const around = {
    left: x - reach,
    right: x + reach,
    top: y - reach,
    bottom: y + reach,
  }
  run.freeze = Math.max(run.freeze, BOOM_FREEZE)
  tell(run, cloud, "boom", (reach / BOOM_REACH) * BOOM_FORCE)
  // It is the flour that hits, and not what he has found.
  const { damage, push } = ownStats(run)
  const harm = damage * BOOM_DAMAGE
  const great = harm * GREAT.damage
  takeDown(run, around, () => (cloud.isGreat ? great : harm))
  for (const foe of foes.filter((one) => boxesOf(one).some(isMet))) {
    const isInFace = isCaughtAtIt(foe)
    const isGreat = cloud.isGreat || isInFace
    const away: Direction = foe.x < x ? -1 : 1
    const back: Direction = foe.facing > 0 ? -1 : 1
    if (isInFace) tell(run, middleOf(boxOf(foe)), "backfires", BOOM_FORCE)
    hurtFoe(run, foe, isGreat ? great : harm, isInFace ? back : away, {
      kind: "knack",
      push,
      isMighty: isGreat,
      at: around,
    })
  }
  blowOnPan(run, around)
  for (const prop of props.filter((one) => isMet(boxOfProp(one)))) {
    hitProp(run, prop)
  }
  cutShots(run, around)
  for (const other of clouds) {
    const far = Math.hypot(other.x - x, other.y - y)
    if (other !== cloud && far < cloud.reach + other.reach) {
      light(run, other, NEXT_FUSE_STEPS, cloud.isGreat)
    }
  }
  const isCarried = isMet(boxOf(run.hero))
  if (isCarried) carry(run, cloud, reach)
  return isCarried
}

const drift = (cloud: Cloud, grid: Grid) => {
  holdStill(cloud)
  cloud.age += 1
  cloud.reach += (cloud.fullReach - cloud.reach) * SPREADING
  const { x, y } = cloud
  if (isStoneAt(grid, x + cloud.vx, y)) cloud.vx = 0
  if (isStoneAt(grid, x + cloud.vx, y + cloud.vy)) cloud.vy = 0
  cloud.x += cloud.vx
  cloud.y += cloud.vy
  cloud.vx *= DRAG
  cloud.vy *= DRAG
  const isLow = isStoneAt(grid, cloud.x, cloud.y + cloud.reach)
  if (cloud.vy >= -1 && isLow) cloud.y -= BILLOWING
}

/** Moves them all on by a step, and tells what is left of them after it. */
export const stepClouds = (
  run: Run,
  clouds: readonly Cloud[],
): { left: Cloud[]; isCarried: boolean } => {
  const { grid } = run.rooms[run.at]
  for (const cloud of clouds) drift(cloud, grid)
  for (const shot of run.shots) {
    // Fire doesn't ask whose flour it is.
    if (shot.look === "puddle" || shot.look === "flame")
      kindle(run, clouds, boxOf(shot))
  }
  const lit = clouds.filter(({ fuse }) => fuse !== null)
  for (const cloud of lit) cloud.fuse = (cloud.fuse ?? 1) - 1
  const isUp = ({ fuse }: Cloud) => fuse !== null && fuse <= 0
  const left = clouds.filter((cloud) => !isUp(cloud))
  let isCarried = false
  for (const cloud of lit.filter(isUp)) {
    isCarried = goUp(run, left, cloud) || isCarried
  }
  return { left: left.filter(({ age }) => age < CLOUD_STEPS), isCarried }
}
