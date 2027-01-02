import {
  boxOf,
  createBody,
  type Direction,
  isLedgeAhead,
  overlaps,
} from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Foe } from "./foe"

/*
 * Large foes don't stand in each other, or nobody sees who of them is about to attack.
 * The lighter one gives way, and looks for a place of its own. Who attacks stays where it
 * is, and the tiny ones of a swarm are in nobody's way.
 */

/** So much air there is between two of them. */
const AIR = CELL / 2

type Spot = Readonly<{ x: number; y: number }>

const isSlow = ({ kind }: Foe) => !kindOf(kind).flies || kind === "eavesdropper"

const largeOthers = (foe: Foe, { rooms, at }: Run) =>
  rooms[at].foes.filter((one) => one !== foe && !kindOf(one.kind).swarm)

const givesWay = (foe: Foe, other: Foe) => {
  const lighter = kindOf(other.kind).weight - kindOf(foe.kind).weight
  return (
    other.mood !== "idle" || lighter > 0 || (lighter === 0 && other.id < foe.id)
  )
}

/** A body that stands there, with so much air to each side. */
const boxAt = ({ width, height }: Foe, { x, y }: Spot, air: number) => {
  const { left, right, top, bottom } = boxOf(createBody(x, y, width, height))
  return {
    left: left - air,
    right: right + air,
    top: top - air,
    bottom: bottom + air,
  }
}

/** Whether somebody it gives way to has this place, or a wall does. */
const isTaken = (foe: Foe, run: Run, spot: Spot) => {
  const box = boxAt(foe, spot, AIR)
  const { grid } = run.rooms[run.at]
  return (
    isStoneAt(grid, spot.x, spot.y - foe.height / 2) ||
    largeOthers(foe, run).some(
      (one) => givesWay(foe, one) && overlaps(box, boxOf(one)),
    )
  )
}

/** The first of these places, for its feet, that nobody has. The last one, if all are taken. */
export const freeSpot = (foe: Foe, run: Run, spots: readonly Spot[]): Spot =>
  spots.find((spot) => !isTaken(foe, run, spot)) ?? spots[spots.length - 1]

/** Whether it has its place to itself, and may begin there. */
export const standsFree = (foe: Foe, run: Run): boolean =>
  !largeOthers(foe, run).some((one) => overlaps(boxOf(foe), boxOf(one)))

/** Who stands or hangs in the way of this one, or in it, and can't fly out of it. */
const walkersAt = (foe: Foe, run: Run, air: number) => {
  const { left, right, ...rest } = boxOf(foe)
  const box = { ...rest, left: left - air, right: right + air }
  return largeOthers(foe, run).filter(
    (one) => isSlow(one) && overlaps(box, boxOf(one)),
  )
}

/** Where a foe on its feet may go that wants to go there: on, no further, or back out of another. */
export const wayThrough = (foe: Foe, run: Run, to: Direction | 0): number => {
  const [inside] = walkersAt(foe, run, 0)
  if (inside) {
    const isRight =
      foe.x > inside.x || (foe.x === inside.x && foe.id > inside.id)
    const away: Direction = isRight ? 1 : -1
    return isLedgeAhead(foe, run.rooms[run.at].grid, away) ? 0 : away
  }
  const isBehind = walkersAt(foe, run, AIR).some(
    ({ x }) => (x - foe.x) * to > 0,
  )
  return isBehind ? 0 : to
}
