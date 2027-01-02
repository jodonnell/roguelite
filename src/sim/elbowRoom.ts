import { boxOf, type Direction, isLedgeAhead } from "./body"
import type { Foe } from "./foes/foe"
import { CELL, isStoneAt } from "./grid"
import type { Run } from "./state"
import { kindOf } from "./foes/kinds"

/*
 * Large foes on one floor don't stand in each other: then nobody sees who of them is about to
 * attack. Each kind that says how readily it `yields` steps aside for those who do so less
 * readily, or who are busy, and doesn't come closer to them than this.
 */

/** So much air is between two of them. */
const GAP = CELL / 4
/** How fast one steps aside. */
const ASIDE_SPEED = 3
/** Who stands in somebody who attacks is no readier to attack than after so many steps. */
const LEAST_READY = 24

/** How far the middles of these two are apart as they stand side by side. */
const besideOf = (foe: Foe, other: Foe) => (foe.width + other.width) / 2 + GAP

/** Whether the other one may stay where it is, and this one is to make room. */
const goesFirst = (other: Foe, foe: Foe, run: Run) => {
  if (other.mood !== "idle") return true
  const [theirs, own] = [other, foe].map(({ kind }) => kindOf(kind).yields ?? 0)
  if (theirs !== own) return theirs < own
  const [near, far] = [other, foe].map(({ x }) => Math.abs(x - run.hero.x))
  return near === far ? other.id < foe.id : near < far
}

/** Those on the same floor for whom it makes room. */
const firstOnes = (foe: Foe, run: Run) =>
  run.rooms[run.at].foes.filter(
    (other) =>
      other !== foe &&
      kindOf(other.kind).yields !== undefined &&
      other.isGrounded &&
      Math.abs(other.y - foe.y) < CELL &&
      goesFirst(other, foe, run),
  )

const isBlocked = (foe: Foe, { rooms, at }: Run, way: Direction) => {
  const { grid, doors } = rooms[at]
  const edge = foe.x + way * (foe.width / 2 + 2 * ASIDE_SPEED)
  return (
    isLedgeAhead(foe, grid, way) ||
    isStoneAt(grid, edge, foe.y - foe.height / 2) ||
    doors.some(
      ({ box }) =>
        edge > box.left &&
        edge < box.right &&
        boxOf(foe).top < box.bottom &&
        foe.y > box.top,
    )
  )
}

/** Whether somebody for whom it makes room stands within so much that way. */
export const isTakenAhead = (foe: Foe, run: Run, far: number): boolean =>
  firstOnes(foe, run).some((other) => {
    const ahead = (other.x - foe.x) * foe.facing
    return ahead > 0 && ahead < besideOf(foe, other) + far
  })

/** To the nearest place beside them all: out of one of them may be into the next. */
const wayOut = (foe: Foe, run: Run, first: readonly Foe[]): Direction => {
  const places = first
    .flatMap((other) => {
      const beside = besideOf(foe, other)
      return [other.x - beside, other.x + beside]
    })
    .filter((x) =>
      first.every((other) => Math.abs(other.x - x) >= besideOf(foe, other) - 1),
    )
    .toSorted((a, b) => Math.abs(a - foe.x) - Math.abs(b - foe.x))
  const ways = places.map((x): Direction => (x > foe.x ? 1 : -1))
  return ways.find((way) => !isBlocked(foe, run, way)) ?? 1
}

/** Steps aside, or stops, after it has decided where it would go. */
export const makeRoom = (foe: Foe, run: Run) => {
  const { yields } = kindOf(foe.kind)
  if (yields === undefined || foe.mood !== "idle" || !foe.isGrounded) return
  if (foe.reign) return
  const first = firstOnes(foe, run)
  const inIt = first.filter(
    (other) => Math.abs(other.x - foe.x) < besideOf(foe, other) - GAP,
  )
  if (inIt.length === 0) {
    const way = Math.sign(foe.vx)
    const isStopped = first.some((other) => {
      const ahead = (other.x - foe.x) * way
      return ahead > 0 && ahead < besideOf(foe, other) + Math.abs(foe.vx)
    })
    // One that strides does so to the end.
    if (isStopped && yields > 0) foe.vx = 0
    return
  }
  if (inIt.some(({ mood }) => mood !== "idle"))
    foe.moodSteps = Math.min(foe.moodSteps, LEAST_READY)
  if (yields === 0) return
  const way = wayOut(foe, run, first)
  foe.vx = isBlocked(foe, run, way) ? 0 : way * ASIDE_SPEED
}
