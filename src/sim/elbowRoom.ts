import {
  type Body,
  type Box,
  boxOf,
  type Direction,
  isClear,
  isLedgeAhead,
  overlaps,
} from "./body"
import type { Foe } from "./foes/foe"
import { kindOf } from "./foes/kinds"
import { CELL } from "./grid"
import type { Room, Run } from "./state"

/*
 * Foes don't stand in each other: one could neither count them nor see who of them winds
 * up. Whoever only waits makes room, and the lighter one before the heavier one. Nobody is
 * moved out of an attack. Small ones may be in a heap, as they hide nobody. Nothing in the
 * file of a foe has to know of this.
 */

/** They may be in each other by so much, as nobody fills all of its box. */
const TOUCHES = 12
/** From this size on a foe hides another. */
const LARGE = 7 * CELL * CELL
/** So fast they make room at most: who flies is a little faster than it hovers. */
const FASTEST = { flies: 4.5, walks: 1.6 } as const
/** The part of what is too close that is gone after a step. */
const EASES = 0.25

const fliesNow = ({ kind }: Foe) => !!kindOf(kind).flies

/**
 * Whether it has nothing to do with the others: lords, pairs, the hunter, who flees with its
 * luck, the hammer, which keeps over all heads by itself, and who isn't all there. Their own
 * files would lead back to the list of all foes.
 */
const isApart = (foe: Foe) => {
  const { isBoss, isHollow, hangs } = kindOf(foe.kind)
  return (
    !!isBoss ||
    !!isHollow ||
    !!hangs ||
    !!foe.bond ||
    foe.rises !== null ||
    foe.heldSteps > 0 ||
    foe.kind === "vespergilt" ||
    foe.kind === "gavelkind" ||
    foe.luck === "runs"
  )
}

const isLarge = ({ kind }: Foe) =>
  kindOf(kind).width * kindOf(kind).height >= LARGE

/**
 * Whether it can go aside now. The tiniest sleep where they are, and lie down elsewhere. Who
 * stands on the points of its legs can't slide.
 */
const canYield = (foe: Foe) => {
  const { mood, stunSteps, dazedSteps, isAsleep, isGrounded, span } = foe
  if (stunSteps > 0 || dazedSteps > 0 || isAsleep || span) return false
  const isTiny = !!kindOf(foe.kind).swarm
  return (isGrounded || fliesNow(foe)) && mood === (isTiny ? "rest" : "idle")
}

/** How deep they are in each other, each way. */
const depthOf = (a: Box, b: Box) => ({
  x: Math.min(a.right, b.right) - Math.max(a.left, b.left) - TOUCHES,
  y: Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) - TOUCHES,
})

/** Whether they are in each other, and one hides the other. */
const isInside = (one: Foe, other: Foe): boolean => {
  if (isApart(one) || isApart(other)) return false
  if (!isLarge(one) && !isLarge(other)) return false
  const { x, y } = depthOf(boxOf(one), boxOf(other))
  return x > 0 && y > 0
}

const goBy = (foe: Foe, { grid, doors }: Room, x: number, y: number) => {
  const there: Body = { ...foe, x: foe.x + x, y: foe.y + y }
  if (!isClear(there, grid)) return false
  if (doors.some(({ box }) => overlaps(boxOf(there), box))) return false
  if (
    !fliesNow(foe) &&
    (foe.tilt !== 0 || isLedgeAhead(there, grid, x > 0 ? 1 : -1))
  )
    return false
  foe.x = there.x
  foe.y = there.y
  return true
}

/** To the nearest place where it is in nobody: out of one of them may be into the next. */
const wayOut = (foe: Foe, other: Foe, all: readonly Foe[]): Direction => {
  const others = all.filter((one) => one !== foe)
  const places = others
    .filter((one) => isInside(foe, one))
    .flatMap(({ x, width }) => {
      const beside = (foe.width + width) / 2
      return [x - beside, x + beside]
    })
    .filter((x) => !others.some((one) => isInside({ ...foe, x }, one)))
    .toSorted((a, b) => Math.abs(a - foe.x) - Math.abs(b - foe.x))
  const isLeft = foe.x < other.x || (foe.x === other.x && foe.id < other.id)
  if (places.length === 0) return isLeft ? -1 : 1
  return places[0] < foe.x ? -1 : 1
}

/** One goes a little out of the other. Tells whether there was room for that. */
const yieldTo = (foe: Foe, other: Foe, room: Room, all: readonly Foe[]) => {
  const { x: deep, y: high } = depthOf(boxOf(foe), boxOf(other))
  const isFlying = fliesNow(foe)
  const most = isFlying ? FASTEST.flies : FASTEST.walks
  const aside = wayOut(foe, other, all) * Math.min(most, deep * EASES)
  if (!isFlying) return goBy(foe, room, aside, 0)
  const up = (foe.y > other.y ? 1 : -1) * Math.min(most, high * EASES)
  // Over who walks it is seen best.
  return high < deep || !fliesNow(other)
    ? goBy(foe, room, 0, up) || goBy(foe, room, aside, 0)
    : goBy(foe, room, aside, 0) || goBy(foe, room, 0, up)
}

/** Who walks to and fro turns round at another, as at a wall. */
const turnAt = (foe: Foe, other: Foe) => {
  if (fliesNow(foe) || fliesNow(other) || foe.mood !== "idle") return
  const way: Direction = other.x > foe.x ? 1 : -1
  if (foe.vx * way > 0) foe.hitWall = true
}

/** Who flies goes out of the way of who walks, and the lighter one of the heavier one. */
const yieldsFirst = (one: Foe, other: Foe) => {
  if (fliesNow(one) !== fliesNow(other)) return fliesNow(one)
  const [a, b] = [kindOf(one.kind).weight, kindOf(other.kind).weight]
  return a === b ? one.id > other.id : a < b
}

/** Whether whoever strides so far would be in one that can't go aside. */
export const isTakenAhead = (foe: Foe, run: Run, far: number): boolean =>
  run.rooms[run.at].foes.some((other) => {
    if (other === foe || canYield(other)) return false
    const ahead = (other.x - foe.x) * foe.facing
    const there = Math.min(Math.max(ahead, 0), far)
    return (
      ahead > 0 && isInside({ ...foe, x: foe.x + foe.facing * there }, other)
    )
  })

/** To be called in every step, after all foes have moved. */
export const makeRoom = (run: Run) => {
  const room = run.rooms[run.at]
  const all = room.foes.filter((foe) => !isApart(foe))
  all.forEach((one, i) => {
    for (const other of all.slice(i + 1)) {
      if (!isInside(one, other)) continue
      turnAt(one, other)
      turnAt(other, one)
      const both = yieldsFirst(one, other) ? [one, other] : [other, one]
      const [first, second] = both
      if (canYield(first) && yieldTo(first, second, room, all)) continue
      if (canYield(second)) yieldTo(second, first, room, all)
    }
  })
}
