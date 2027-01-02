import { type Box, boxOf, type Direction, middleOf } from "@/src/sim/body"
import { isAtTrick } from "@/src/sim/champions/champion"
import { type Foe, foeWith, setMood } from "@/src/sim/foes/foe"
import { CELL, cellAt, isStoneAt, isThin } from "@/src/sim/grid"
import { ownStats } from "@/src/sim/heirs"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { isHeavy } from "./heavy"
import {
  farBetween,
  handOf,
  isSewn,
  type Knot,
  tear,
  tell,
  type Yarn,
} from "./yarn"

/** A foe that strikes gets no further than its thread, and trips. */
const TRIP_DAMAGE = 1.1
const TRIPPED_STEPS = 40
/** What does not strike stretches a thread so far before it tears. */
const STRETCHES = 1.7
/** How long a needle is. */
const NEEDLE = 26
/** And so far from her hand. */
const FARTHEST = 1100
/** What each other foe on the thread takes of a blow. */
const SHARE = 0.4

/**
 * Stops a foe as a wall would. One that isn't heavy goes head over heels, and a
 * champion goes on with its trick.
 */
const trip = (run: Run, foe: Foe, way: Direction) => {
  hurtFoe(run, foe, ownStats(run).damage * TRIP_DAMAGE, way, { kind: "knack" })
  if (!isAtTrick(foe)) foe.hitWall = true
  if (isHeavy(foe)) return
  setMood(foe, "rest")
  foe.stunSteps = TRIPPED_STEPS
  foe.vx = way * 3
}

/** Whether a line goes through a box. */
export const crosses = (
  from: { x: number; y: number },
  to: { x: number; y: number },
  { left, right, top, bottom }: Box,
): boolean => {
  let [first, last] = [0, 1]
  for (const [start, end, least, most] of [
    [from.x, to.x, left, right],
    [from.y, to.y, top, bottom],
  ]) {
    const long = end - start
    if (Math.abs(long) < 0.001) {
      if (start < least || start > most) return false
      continue
    }
    const [a, b] = [(least - start) / long, (most - start) / long]
    first = Math.max(first, Math.min(a, b))
    last = Math.min(last, Math.max(a, b))
  }
  return first <= last
}

const snap = (run: Run, yarn: Yarn, at: { x: number; y: number }) => {
  tell(run, "trip", at)
  tear(run, yarn)
}

/** A stretch of the thread between two knots. Tells whether it tore. */
const watch = (run: Run, yarn: Yarn, from: Knot, to: Knot): boolean => {
  const far = farBetween(from, to)
  if (far > to.length) {
    const ends = [foeWith(run, from.foe), foeWith(run, to.foe)]
    if (ends.some((foe) => foe?.mood === "strike")) {
      ends.forEach((foe, i) => {
        if (!foe) return
        const other = i === 0 ? to : from
        trip(run, foe, other.x < foe.x ? -1 : 1)
      })
      snap(run, yarn, { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 })
      return true
    }
    if (far > to.length * STRETCHES) {
      tear(run, yarn)
      return true
    }
  }
  const caught = run.rooms[run.at].foes.find(
    (foe) =>
      foe.mood === "strike" &&
      !isSewn(yarn, foe) &&
      crosses(from, to, boxOf(foe)),
  )
  if (!caught) return false
  trip(run, caught, caught.vx > 0 ? -1 : 1)
  snap(run, yarn, middleOf(caught))
  return true
}

/** Whether there still is something that a needle can stick in: gates open. */
const isStuck = (run: Run, { x, y }: Knot) => {
  const { grid } = run.rooms[run.at]
  return [0, -NEEDLE, NEEDLE].some((across) =>
    [0, -NEEDLE, NEEDLE].some((down) => {
      const [column, row] = [x + across, y + down].map((at) =>
        Math.floor(at / CELL),
      )
      return (
        isStoneAt(grid, x + across, y + down) ||
        isThin(cellAt(grid, column, row))
      )
    }),
  )
}

/** Follows the foes on the thread, and does what it does by itself. */
export const stepThread = (run: Run, yarn: Yarn) => {
  // What has fallen, or was opened, gives its yarn back at once.
  const isThere = (knot: Knot) =>
    knot.foe === null ? isStuck(run, knot) : !!foeWith(run, knot.foe)
  yarn.balls += yarn.knots.filter((knot) => !isThere(knot)).length
  yarn.knots = yarn.knots.filter(isThere)
  for (const knot of yarn.knots) {
    const foe = foeWith(run, knot.foe)
    knot.wasX = knot.x
    knot.wasY = knot.y
    if (foe) Object.assign(knot, middleOf(foe))
  }
  // While she pulls, it holds.
  if (yarn.pull) return
  const last = yarn.knots.at(-1)
  if (!last) return
  if (farBetween(last, handOf(run)) > FARTHEST) {
    tear(run, yarn)
    return
  }
  for (let i = 1; i < yarn.knots.length; i += 1) {
    if (watch(run, yarn, yarn.knots[i - 1], yarn.knots[i])) return
  }
}

/** A blow runs along the thread to all others that are on it, or this part of it. */
export const shareBlow = (
  run: Run,
  yarn: Yarn,
  foe: Foe,
  damage: number,
  part = SHARE,
) => {
  if (!isSewn(yarn, foe)) return
  const others = yarn.knots.flatMap(({ foe: id }) =>
    id === foe.id ? [] : (foeWith(run, id) ?? []),
  )
  for (const other of others) {
    const way = other.x < foe.x ? -1 : 1
    hurtFoe(run, other, damage * part, way, { kind: "knack" })
  }
}
