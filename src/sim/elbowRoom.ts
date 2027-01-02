import { type Box, boxOf, isLedgeAhead } from "./body"
import type { Foe } from "./foes/foe"
import { isHunter } from "./hunter/hunter"
import { isInSight } from "./sight"
import type { Run } from "./state"
import { boxesOf, kindOf } from "./stepFoes"

/*
 * Nobody stands in a large foe, so that each is seen by itself, and all make room for a
 * large one that winds up. Small ones may crowd together. Who only waits gives way: it
 * stops, or goes aside. Nothing in the file of a foe has to know of this.
 */

/** They leave so much air between them, and more around who is about to strike. */
const GAP = 14
const GAP_AT_IT = 44
/** So fast one goes back on its feet, and aside in the air. */
const BACKS = 1.3
const FLITS = 3.4
/** How soon who flies gets that fast. */
const TURNS = 0.1
/** Two that have only just met don't shove each other. */
const DEEP = 60

const around = (boxes: readonly Box[]): Box => ({
  left: Math.min(...boxes.map(({ left }) => left)),
  right: Math.max(...boxes.map(({ right }) => right)),
  top: Math.min(...boxes.map(({ top }) => top)),
  bottom: Math.max(...boxes.map(({ bottom }) => bottom)),
})

/** From this size on, in square pixels, somebody hides others, or is hidden only in part. */
const LARGE = 40000
const isLarge = ({ left, right, top, bottom }: Box) =>
  (right - left) * (bottom - top) >= LARGE

const isAtIt = ({ mood }: Foe) => mood === "windup" || mood === "strike"

/** Lords do as they like, a swarm is one thing, and what hangs can't go anywhere. */
const takesPart = (foe: Foe) => {
  const { isBoss, swarm = 1, hangs } = kindOf(foe.kind)
  return !isBoss && swarm === 1 && !hangs && !isHunter(foe) && !foe.isAsleep
}

/** Whether it is this one that gives way, and not the other. */
const givesWay = (foe: Foe, other: Foe, { hero }: Run): boolean => {
  if (other.mood !== "idle" || other.reign) return true
  const [flies, otherFlies] = [foe, other].map(
    ({ kind }) => !!kindOf(kind).flies,
  )
  if (flies !== otherFlies) return flies
  const [far, otherFar] = [foe, other].map(({ x }) => Math.abs(x - hero.x))
  return far === otherFar ? foe.id > other.id : far > otherFar
}

/** On its feet it stops before the other, and steps back if it is too near. */
const stepBack = (foe: Foe, way: -1 | 1, deep: number, run: Run) => {
  const { grid } = run.rooms[run.at]
  const isPacing = (run.hero.x - foe.x) * way >= 0
  if (foe.vx * way < 0) foe.vx = 0
  // Nothing is that way that it wants, so it goes round the other way.
  if (isPacing) foe.facing = way
  if (deep > GAP && !isLedgeAhead(foe, grid, way)) foe.vx = way * BACKS
}

/**
 * In the air it drifts aside, or up if that is shorter and it is still seen up there: never
 * down onto anybody's head.
 */
const driftOff = (
  foe: Foe,
  way: -1 | 1,
  { deep, high }: Readonly<{ deep: number; high: number }>,
  run: Run,
) => {
  const part = Math.min(1, Math.min(deep, high) / DEEP)
  const over = { x: foe.x, y: foe.y - foe.height - high }
  if (high < deep && isInSight(over, run))
    foe.vy += (-FLITS * part - foe.vy) * TURNS
  else foe.vx += (way * FLITS * part - foe.vx) * TURNS
}

/** To be called for a foe that has just decided where it goes. */
export const makeRoom = (foe: Foe, run: Run) => {
  if (foe.mood !== "idle" || foe.reign || foe.bond || !takesPart(foe)) return
  const { flies } = kindOf(foe.kind)
  const own = around(boxesOf(foe))
  for (const other of run.rooms[run.at].foes) {
    if (other === foe || !takesPart(other) || !givesWay(foe, other, run))
      continue
    const box = around(boxesOf(other))
    if (!isLarge(own) && !isLarge(box)) continue
    const gap = isAtIt(other) ? GAP_AT_IT : GAP
    const way =
      foe.x < other.x || (foe.x === other.x && foe.id < other.id) ? -1 : 1
    const deep = gap + (way < 0 ? own.right - box.left : box.right - own.left)
    const high = gap + own.bottom - box.top
    if (deep <= 0 || high <= 0 || own.top >= box.bottom) continue
    if (flies) driftOff(foe, way, { deep, high }, run)
    else stepBack(foe, way, deep, run)
  }
}

/** Before so much of another, one of a swarm is lost. */
const LOST = 0.3
/** It looks no longer than this for a place where it is seen. */
const PATIENCE = 180

/** Whether one of the tiniest has nobody large right behind it, where nobody would see it. */
export const isInTheOpen = (foe: Foe, run: Run): boolean => {
  const { swarm = 1, strikesTogether } = kindOf(foe.kind)
  if (swarm === 1 || strikesTogether || foe.moodSteps > PATIENCE) return true
  const own = boxOf(foe)
  return !run.rooms[run.at].foes.some((other) => {
    if (other.kind === foe.kind) return false
    const box = around(boxesOf(other))
    const wide = Math.min(own.right, box.right) - Math.max(own.left, box.left)
    const high = Math.min(own.bottom, box.bottom) - Math.max(own.top, box.top)
    return wide > 0 && high > 0 && wide * high > LOST * foe.width * foe.height
  })
}
