import { type Box, overlaps } from "@/src/sim/body"
import { homeOf } from "@/src/sim/folk/ajar"
import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import { CELL, cellAt, type Grid, isSlope } from "@/src/sim/grid"
import { draw, type Keeper } from "@/src/sim/random"
import { isSameScreen, screenAt } from "@/src/sim/rooms/template"
import type { Room, Run } from "@/src/sim/state"
import { farOf } from "@/src/sim/traps/trap"

/*
 * Where something can stand or hang in a room, whatever its size and outline. Only
 * places count that are surely got to with a basic jump. What needs leaves, furniture or
 * a clever jump is left out: the search is careful, and not complete.
 */

export type Place = Readonly<{ x: number; y: number }>
/** A cell that holds, with air over it. */
type Floor = Readonly<{ column: number; row: number }>

/** A hero is a little taller than two cells. */
const TALL = 3
const JUMPS_UP = 3
const JUMPS_ASIDE = 3

const isFloor = (grid: Grid, column: number, row: number) => {
  const cell = cellAt(grid, column, row)
  return cell === "solid" || cell === "platform" || isSlope(cell)
}
const isAir = (grid: Grid, column: number, row: number) => {
  const cell = cellAt(grid, column, row)
  // One gets through platforms from below.
  return cell === "empty" || cell === "platform" || cell === "leaf"
}
/** Whether a hero fits in here with its feet on the top of this row. */
const fits = (grid: Grid, column: number, row: number, tall = TALL) => {
  for (let up = 1; up <= tall; up += 1) {
    if (!isAir(grid, column, row - up)) return false
  }
  return true
}
const canStand = (grid: Grid, column: number, row: number) =>
  row > 0 &&
  row < grid.length &&
  column >= 0 &&
  column < grid[0].length &&
  isFloor(grid, column, row) &&
  cellAt(grid, column, row - 1) !== "spikes" &&
  fits(grid, column, row)

/** Where who drops here comes to stand, if that is anywhere good. */
const under = (grid: Grid, column: number, from: number): Floor[] => {
  for (let row = from; row < grid.length; row += 1) {
    if (canStand(grid, column, row)) return [{ column, row }]
    if (!isAir(grid, column, row)) return []
  }
  return []
}

const nextTo = (grid: Grid, { column, row }: Floor): Floor[] => {
  const found: Floor[] = []
  for (const way of [1, -1]) {
    for (const step of [0, -1, 1]) {
      // One cell up or down is walked only where there is a slope.
      const here = cellAt(grid, column, row)
      const there = cellAt(grid, column + way, row + step)
      const isEven = step === 0 || isSlope(here) || isSlope(there)
      if (isEven && canStand(grid, column + way, row + step)) {
        found.push({ column: column + way, row: row + step })
      }
    }
    if (fits(grid, column + way, row)) {
      found.push(...under(grid, column + way, row))
    }
    for (let up = 1; up <= JUMPS_UP; up += 1) {
      if (!fits(grid, column, row, TALL + up)) break
      for (let aside = 1; aside <= JUMPS_ASIDE; aside += 1) {
        const at = column + way * aside
        if (!fits(grid, at, row - up)) break
        if (canStand(grid, at, row - up)) {
          found.push({ column: at, row: row - up })
        }
      }
    }
  }
  for (let up = 1; up <= JUMPS_UP; up += 1) {
    if (!fits(grid, column, row, TALL + up)) break
    if (canStand(grid, column, row - up)) found.push({ column, row: row - up })
  }
  return found
}

const known = new WeakMap<Room, readonly Floor[]>()

/** The floors that one gets to from the doors, and can come back from by jumping. */
const floorsIn = (room: Room): readonly Floor[] => {
  const before = known.get(room)
  if (before) return before
  const { grid, doors } = room
  const open: Floor[] = doors.flatMap(({ side, box }) => {
    const middle = Math.floor((box.left + box.right) / 2 / CELL)
    if (side === "left") {
      return under(grid, box.right / CELL, box.bottom / CELL)
    }
    if (side === "right") {
      return under(grid, box.left / CELL - 1, box.bottom / CELL)
    }
    if (side === "top") return under(grid, middle, box.bottom / CELL + TALL)
    return under(grid, middle, box.top / CELL - 1)
  })
  const found = new Map<number, Floor>()
  const add = (floor: Floor) => {
    const key = floor.row * 1000 + floor.column
    if (found.has(key)) return
    found.set(key, floor)
    open.push(floor)
  }
  for (const floor of open.splice(0)) add(floor)
  for (let floor = open.pop(); floor; floor = open.pop()) {
    nextTo(grid, floor).forEach(add)
  }
  const all = [...found.values()].filter(({ column, row }) => {
    const at = screenAt((column + 0.5) * CELL, row * CELL - 1)
    return room.screens.some((screen) => isSameScreen(screen, at))
  })
  known.set(room, all)
  return all
}

/** So far something is from every door, and from what else stands there. */
const FROM_DOOR = 2.5 * CELL
const FROM_OTHERS = CELL
/** Furniture moves, so it is given more room. */
const FROM_FURNITURE = 1.5 * CELL

const grow = ({ left, right, top, bottom }: Box, by: number): Box => ({
  left: left - by,
  right: right + by,
  top: top - by,
  bottom: bottom + by,
})
const around = ({ x, y }: Place, aside: number, up: number): Box => ({
  left: x - aside,
  right: x + aside,
  top: y - up,
  bottom: y,
})

/** What is there already, and may not be stood in front of. */
const taken = (run: Run, at: number): Box[] => {
  const { doors, props, stands, lecterns, pieces, traps } = run.rooms[at]
  const { seller } = run.finds
  const worn = run.gear.lying.filter(({ room }) => room === at)
  return [
    ...doors.map(({ box }) => grow(box, FROM_DOOR)),
    ...[...props, ...stands, ...lecterns, ...worn].map((one) =>
      grow(around(one, CELL / 2, CELL), FROM_OTHERS),
    ),
    // Some secrets ask for patience, and nobody has that under a trap.
    ...traps.flatMap((trap) => {
      const { x, y } = farOf(trap)
      const own = trap.plan.far
        ? [grow({ left: x, right: x, top: y, bottom: y }, CELL)]
        : []
      return [trap.box, ...own]
    }),
    ...run.folk.guests.flatMap((guest) => {
      const home = guest.name === "ajar" ? homeOf(guest) : null
      return home?.room === at
        ? [grow(around(home, CELL, 3 * CELL), FROM_OTHERS)]
        : []
    }),
    ...(seller?.room === at
      ? [grow(around(seller, 2 * CELL, 4 * CELL), FROM_OTHERS)]
      : []),
    ...pieces.flatMap((piece) => {
      const { boxes, ledges }: FurnitureKind = allFurniture()[piece.kind]
      const tops = (ledges?.(piece, run) ?? []).map(({ left, right, y }) => ({
        left,
        right,
        top: y - 2 * CELL,
        bottom: y,
      }))
      return [
        around(piece, CELL / 2, CELL),
        ...(boxes?.(piece, run) ?? []),
        ...tops,
      ].map((box) => grow(box, FROM_FURNITURE))
    }),
  ]
}

type Need = Readonly<{
  /** So many cells to each side of it are floor as well. */
  aside: number
  /** So many cells over all of these are free. */
  over: number
}>

/** Every place on an even floor of a room where something of this size can be. */
export const spotsIn = (
  run: Run,
  at: number,
  { aside, over }: Need,
): Place[] => {
  const room = run.rooms[at]
  const { grid } = room
  const boxes = taken(run, at)
  const isHeld = (column: number, row: number) => {
    const cell = cellAt(grid, column, row)
    if (cell !== "solid" && cell !== "platform") return false
    for (let up = 1; up <= over; up += 1) {
      if (cellAt(grid, column, row - up) !== "empty") return false
    }
    return row - over >= 0
  }
  return floorsIn(room).flatMap(({ column, row }) => {
    for (let by = -aside; by <= aside; by += 1) {
      const isIn = column + by > 0 && column + by < grid[0].length - 1
      if (!isIn || !isHeld(column + by, row)) return []
    }
    const place = { x: (column + 0.5) * CELL, y: row * CELL }
    const box = around(place, (aside + 0.5) * CELL, over * CELL)
    return boxes.some((other) => overlaps(box, other)) ? [] : [place]
  })
}

export const shuffled = <Item>(
  keeper: Keeper,
  items: readonly Item[],
): Item[] => {
  const left = [...items]
  const found: Item[] = []
  while (left.length > 0)
    found.push(...left.splice(draw(keeper, left.length), 1))
  return found
}

/** So near to each other, all of them are seen at once. */
const SEEN_ACROSS = 14 * CELL
const SEEN_DOWN = 6 * CELL

/** So many places in sight of each other, none of them close to the next. */
export const pickGroup = (
  keeper: Keeper,
  places: readonly Place[],
  count: number,
  apart: number,
): Place[] | null => {
  for (const first of shuffled(keeper, places).slice(0, 6)) {
    const group = [first]
    for (const place of shuffled(keeper, places)) {
      if (group.length === count) break
      const isGood = group.every(({ x, y }) => {
        const [across, down] = [Math.abs(place.x - x), Math.abs(place.y - y)]
        return across >= apart && across <= SEEN_ACROSS && down <= SEEN_DOWN
      })
      if (isGood) group.push(place)
    }
    if (group.length === count) return group
  }
  return null
}
