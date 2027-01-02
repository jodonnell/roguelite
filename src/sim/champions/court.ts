import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { byBoldness } from "@/src/sim/climb"
import { CELL, cellAt, isStoneAt } from "@/src/sim/grid"
import { type Keeper, pick } from "@/src/sim/random"
import type { Plan } from "@/src/sim/rooms/template"
import { rooms } from "@/src/sim/rooms"
import type { Room, Run } from "@/src/sim/state"
import { champions } from "./index"
import { crown } from "./crown"

/*
 * Where champions are met: one in a part that has them, seldom near the start. One of
 * the foes that are there anyway wears the crown. Only a full house has more.
 */

/** How likely a hall is to have one, where the foes are kind and where they are bold. */
const ODDS = { kind: 8, bold: 45 }
/** A larger room stands for as many small ones, but for no more than this. */
const MOST_COUNTED = 2
/** A champion has less company than others, though more where they are bold. */
const MOST_FOES = { kind: 5, bold: 7 }
const LEAST_AWAY = 2
const CLEAR_OF_DOORS = 2 * CELL

/** What ends at the edge of a cell isn't in the next one. */
const TINY = 0.001

/** Whether no wall is in the way of all of it. */
export const isFree = ({ grid }: Room, { left, right, top, bottom }: Box) => {
  for (let row = Math.floor(top / CELL); row * CELL < bottom; row += 1) {
    for (let at = Math.floor(left / CELL); at * CELL < right; at += 1) {
      if (cellAt(grid, at, row) === "solid") return false
    }
  }
  // A ceiling that slants comes down lowest over one of its sides, or where a cell ends.
  const sides = [left, right - TINY]
  for (let at = Math.floor(left / CELL) + 1; at * CELL < right; at += 1) {
    sides.push(at * CELL, at * CELL - TINY)
  }
  return sides.every((side) => !isStoneAt(grid, side, top))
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

const oddsOf = ({ boldness, screens }: Room) =>
  byBoldness(boldness, ODDS.kind, ODDS.bold) *
  Math.min(MOST_COUNTED, screens.length)

/** Gives a crown to one of the foes in a room. Tells whether any of them can wear it. */
const crownIn = (
  keeper: Keeper,
  room: Room,
  { doors }: Pick<Plan, "doors">,
  isCrowded: boolean,
): boolean => {
  const boxes = doors.map(({ box }) => box)
  const lords = room.foes.flatMap((foe) => crowned(foe, room, boxes) ?? [])
  if (lords.length === 0) return false
  const lord = pick(
    keeper,
    lords.flatMap((one) =>
      Array<Foe>(champions[one.kind]?.chances ?? 1).fill(one),
    ),
  )
  // Those that came along last stay away, unless everybody is at home.
  const others = room.foes.filter(({ id }) => id !== lord.id)
  const most = isCrowded
    ? Infinity
    : Math.round(byBoldness(room.boldness, MOST_FOES.kind, MOST_FOES.bold))
  room.foes = [lord, ...others.slice(0, most - 1)]
  room.lostFoes = room.foes.length
  return true
}

/**
 * Has so many halls of a part have a champion each. The bolder the foes in one are,
 * the likelier it is chosen.
 */
export const crownSome = (
  keeper: Keeper,
  { rooms: places }: Run["castle"],
  built: readonly Room[],
  plans: readonly Pick<Plan, "doors">[],
  { count = 1, isCrowded = false } = {},
) => {
  let missing = count
  let left = places.flatMap(({ template, away }, i) =>
    rooms[template].kind === "hall" && away >= LEAST_AWAY ? [i] : [],
  )
  while (missing > 0 && left.length > 0) {
    // The likelier a room is to have one, the more often it is there.
    const chances = left.flatMap((i) =>
      Array<number>(Math.ceil(oddsOf(built[i]))).fill(i),
    )
    const chosen = pick(keeper, chances)
    if (crownIn(keeper, built[chosen], plans[chosen], isCrowded)) missing -= 1
    left = left.filter((i) => i !== chosen)
  }
}
