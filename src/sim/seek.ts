import { boxOf, createBody, dropThrough, overlaps } from "./body"
import { clamp } from "./between"
import { FOE_GRAVITY, type Foe, setMood } from "./foes/foe"
import { kindOf } from "./foes/kinds"
import { CELL } from "./grid"
import { holdersOf, isHunter } from "./hunter/hunter"
import { isFoeInSight, isInSight } from "./sight"
import type { Run } from "./state"
import { type Stop, wayTo } from "./seekWay"

/*
 * Nobody has to search for a foe: who has been out of sight for a while comes to where the
 * hero is, each in its own way. Nobody attacks on the way, and once it is in sight it does
 * what it always does. Who has a place of its own stays there, and so does who can't get to
 * the hero.
 */

/** The way of a foe that comes to the hero. It is never changed in place. */
export type Seeking = Readonly<{
  way: readonly Stop[]
  /** How many steps more it may take to the next stop. */
  left: number
  /** Whether it has been in the air since the last stop, and how often it came down elsewhere. */
  isUp: boolean
  missed: number
}>

/** So long it is out of sight before it comes. */
export const SEEKS_AFTER = 120
/** Nobody sees it run. Once it is in sight it slows down. */
const SPEED = { unseen: 6.5, seen: 4 }
/** What flies gets faster and slower softly. */
const SOFTLY = 0.12
/** Its way ends so far inside of what is seen. */
const INSIDE = 1.5 * CELL
const THERE = { walks: 2, flies: 16 }
/** It may take so long, and so many steps for each pixel: else something is in its way. */
const PATIENCE = { least: 90, each: 0.4 }
/** So often it may come down where it didn't want to. */
const MISSES = 4
/** Then, or if there is no way, it stays for so long before it tries again. */
const GIVES_UP_FOR = 240
/** So much room there is to each side of one that has come. */
const AIR = CELL / 2
/** So high over where it lands a hop goes, and so fast aside. */
const HOPS_OVER = 84
const HOP_SPEED = 9
const STUMBLE = 24

const isHeld = (foe: Foe) => !!kindOf(foe.kind).flies || foe.isGrounded

/** Whether all that are left are of those that come last. */
const isLeftAlone = ({ rooms, at }: Run) =>
  holdersOf(rooms[at]).every(({ kind }) => kindOf(kind).comesLast)

const wantsTo = (foe: Foe, run: Run): boolean => {
  const { isBoss, hangs, stays, comesLast } = kindOf(foe.kind)
  if (isBoss || hangs || stays || isHunter(foe) || run.ending) return false
  // Who has gold wants to get away with it, and two with a plan have that.
  if (foe.isAsleep || foe.purse > 0 || foe.bond) return false
  return !comesLast || isLeftAlone(run)
}

/** Whether it has set out, or does now. */
export const isSeeking = (foe: Foe, run: Run): boolean =>
  foe.mood === "idle" &&
  (!!foe.seeks ||
    ((foe.unseen ?? 0) >= SEEKS_AFTER && isHeld(foe) && wantsTo(foe, run)))

/** To be called in every step, for each foe. */
export const countUnseen = (foe: Foe, run: Run) => {
  foe.unseen = isFoeInSight(foe, run) ? 0 : (foe.unseen ?? 0) + 1
}

const giveUp = (foe: Foe) => {
  foe.seeks = null
  foe.unseen = SEEKS_AFTER - GIVES_UP_FOR
  foe.vx = 0
  if (kindOf(foe.kind).flies) foe.vy = 0
}

/** It is there, and at home there for as long as the hero is in this room. */
const arrive = (foe: Foe) => {
  foe.belongs ??= { x: foe.homeX, y: foe.homeY }
  Object.assign(foe, { seeks: null, unseen: 0, homeX: foe.x, homeY: foe.y })
  setMood(foe, "idle")
}

/** Where the others are, or will be. The tiny ones of a swarm are in nobody's way. */
const placesOfOthers = (foe: Foe, { rooms, at }: Run) =>
  rooms[at].foes
    .filter((one) => one !== foe && !kindOf(one.kind).swarm)
    .map((one) => {
      const { x, y } = one.seeks?.way.at(-1) ?? one
      return boxOf(createBody(x, y, one.width + 2 * AIR, one.height))
    })

const fly = (foe: Foe, { x, y }: Stop, speed: number) => {
  const [right, down] = [x - foe.x, y - foe.y]
  const far = Math.hypot(right, down) || 1
  // Or it would fly in circles around a corner, or get caught on it.
  const fast = Math.min(speed, 2 + far / 12)
  foe.vx += ((right / far) * fast - foe.vx) * SOFTLY
  foe.vy += ((down / far) * fast - foe.vy) * SOFTLY
}

const goOnFeet = (foe: Foe, run: Run, stop: Stop, isNew: boolean) => {
  const isHop = stop.how === "hop"
  const left = stop.x - foe.x
  if (isNew && isHop) {
    const high = Math.max(0, foe.y - stop.y) + HOPS_OVER
    foe.vy = -Math.sqrt(2 * FOE_GRAVITY * high)
  }
  // Caught on foot, as on the top of a slope, it hops over that.
  const isCaught = !isNew && foe.isGrounded && foe.x === foe.wasX
  if (isCaught && stop.how === "walk")
    foe.vy = -Math.sqrt(2 * FOE_GRAVITY * STUMBLE)
  const isOver = foe.y < stop.y - CELL / 2
  if (stop.how === "drop" && isOver) dropThrough(foe, run.rooms[run.at].grid)
  const speed = isFoeInSight(foe, run) ? SPEED.seen : SPEED.unseen
  const most = isHop ? HOP_SPEED : speed
  foe.vx = clamp(left, -most, most)
}

const isAt = (foe: Foe, { x, y }: Stop) => {
  const { flies } = kindOf(foe.kind)
  return flies
    ? Math.hypot(x - foe.x, y - foe.y) < THERE.flies
    : foe.isGrounded &&
        Math.abs(x - foe.x) < THERE.walks &&
        Math.abs(y - foe.y) < CELL
}

const SETS_OUT: Seeking = { way: [], left: 0, isUp: false, missed: 0 }

/** Goes on to where the hero is, one step. */
export const seek = (foe: Foe, run: Run) => {
  const { width, height, kind } = foe
  const { flies } = kindOf(kind)
  const others = placesOfOthers(foe, run)
  const isGood = ({ x, y }: Readonly<{ x: number; y: number }>) => {
    if (!isInSight({ x, y: flies ? y - height / 2 : y }, run, -INSIDE))
      return false
    const own = boxOf(createBody(x, y, width, height))
    return !others.some((box) => overlaps(own, box))
  }
  if (isHeld(foe) && isGood(foe)) {
    arrive(foe)
    return
  }
  const { way: last, left, isUp, missed } = foe.seeks ?? SETS_OUT
  let way = last
  const isThere = way.length > 0 && isAt(foe, way[0])
  if (isThere) way = way.slice(1)
  const end = way.at(-1)
  const hasMissed = !flies && isUp && foe.isGrounded && !isThere
  // The hero has gone on meanwhile, or this is where it sets out.
  const isNew =
    isHeld(foe) && (!end || hasMissed || ((isThere || !!flies) && !isGood(end)))
  if (isNew) way = wayTo(run.rooms[run.at].grid, foe, isGood) ?? []
  if (way.length === 0 && isHeld(foe)) {
    giveUp(foe)
    return
  }
  const [stop] = way
  if (!stop) return
  const isNext = isThere || isNew
  const far = Math.hypot(stop.x - foe.x, stop.y - foe.y)
  const most = PATIENCE.least + far * PATIENCE.each
  foe.seeks = {
    way,
    left: isNext ? most : left - 1,
    isUp: !foe.isGrounded,
    missed: hasMissed ? missed + 1 : missed,
  }
  if (foe.seeks.left < 0 || foe.seeks.missed > MISSES) {
    giveUp(foe)
    return
  }
  foe.attack = ""
  if (Math.abs(stop.x - foe.x) > THERE.walks)
    foe.facing = stop.x < foe.x ? -1 : 1
  if (flies) fly(foe, stop, isFoeInSight(foe, run) ? SPEED.seen : SPEED.unseen)
  else goOnFeet(foe, run, stop, isNext)
}
