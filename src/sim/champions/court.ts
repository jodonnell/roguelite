import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt } from "@/src/sim/grid"
import { draw, type Keeper, pick } from "@/src/sim/random"
import type { Plan } from "@/src/sim/rooms/template"
import type { Room } from "@/src/sim/state"
import { champions } from "./index"
import { crown } from "./crown"

/*
 * Where champions are met: seldom, and more often the further a room is from the
 * start. One of the foes that are there anyway wears the crown.
 */

/** How often, in percent, for each screen between a room and the start. */
const ODDS = [0, 0, 7, 12, 18, 25, 32, 38]
/** A larger room stands for as many small ones, but for no more than this. */
const MOST_COUNTED = 2
/** A champion has less company than others. */
const MOST_FOES = 5
const CLEAR_OF_DOORS = 2 * CELL

/** Whether no wall is in the way of all of it. */
export const isFree = ({ grid }: Room, { left, right, top, bottom }: Box) => {
  for (let row = Math.floor(top / CELL); row * CELL < bottom; row += 1) {
    for (let at = Math.floor(left / CELL); at * CELL < right; at += 1) {
      if (cellAt(grid, at, row) === "solid") return false
    }
  }
  return true
}

/** The champion that a foe would be, if there is room for it where it stands. */
export const crowned = (
  foe: Foe,
  room: Room,
  doors: readonly Box[],
): Foe | null => {
  if (!champions[foe.kind]) return null
  const lord = crown({ ...foe })
  const box = boxOf(lord)
  const about = {
    ...box,
    left: box.left - CLEAR_OF_DOORS,
    right: box.right + CLEAR_OF_DOORS,
  }
  const isClear = !doors.some((door) => overlaps(about, door))
  return isClear && isFree(room, box) ? lord : null
}

/** Gives a crown to one of the foes in a room that is this far away, sometimes. */
export const crownSome = (
  keeper: Keeper,
  room: Room,
  { doors }: Pick<Plan, "doors">,
  away: number,
) => {
  const odds =
    ODDS[Math.min(away, ODDS.length - 1)] *
    Math.min(MOST_COUNTED, room.screens.length)
  if (draw(keeper, 100) >= odds) return
  const boxes = doors.map(({ box }) => box)
  const lords = room.foes.flatMap((foe) => crowned(foe, room, boxes) ?? [])
  if (lords.length === 0) return
  const lord = pick(
    keeper,
    lords.flatMap((one) =>
      Array<Foe>(champions[one.kind]?.chances ?? 1).fill(one),
    ),
  )
  // Those that came along last stay away.
  const others = room.foes.filter(({ id }) => id !== lord.id)
  room.foes = [lord, ...others.slice(0, MOST_FOES - 1)]
  room.lostFoes = room.foes.length
}
