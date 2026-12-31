import { CELL, type Grid } from "@/src/sim/grid"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { gridWith, type Plan, readPicture } from "@/src/sim/rooms/template"
import type { Room, Run } from "@/src/sim/state"
import type { Laid } from "./secret"

/*
 * Walls that give way for good. The glass of a room isn't painted anew for that: it
 * stays as it was, and what has come open is drawn over it by the piece that did it.
 */

const plans = new Map<RoomName, Plan>()
/** What a room is like with all its doors. Each picture is read once, as that takes a while. */
export const planOf = (template: RoomName): Plan => {
  const plan = plans.get(template) ?? readPicture(rooms[template])
  plans.set(template, plan)
  return plan
}

/** Keeps how the room was, for whoever painted it. */
const remember = (room: Room) => {
  room.painted ??= {
    grid: room.grid.map((cells) => [...cells]),
    doors: room.doors,
  }
}

export type Cells = Readonly<{
  column: number
  row: number
  wide: number
  high: number
}>

const cellsOf = ({ column, row, wide, high }: Cells) =>
  Array.from({ length: wide * high }, (_, i) => ({
    column: column + (i % wide),
    row: row + Math.floor(i / wide),
  }))

/** Whether all of this is stone, and a part of the room's picture. */
export const isAllStone = (
  grid: Grid,
  { column, row, wide, high }: Cells,
): boolean => {
  for (let y = row; y < row + high; y += 1) {
    for (let x = column; x < column + wide; x += 1) {
      if (grid[y]?.[x] !== "solid") return false
    }
  }
  return true
}

export const digOut = (room: Room, cells: Cells) => {
  remember(room)
  for (const { column, row } of cellsOf(cells)) room.grid[row][column] = "empty"
}

/** Opens one more door of a room: its exits and its doors are in the same order. */
const openDoor = (run: Run, room: number, door: number) => {
  const now = run.rooms[room]
  const plan = planOf(run.castle.rooms[room].template)
  const own = plan.doors[door]
  remember(now)
  now.doors = [...now.doors, own]
  const opened = gridWith(plan, [own])
  const walled = gridWith(plan, [])
  now.grid.forEach((cells, row) =>
    cells.forEach((_, column) => {
      if (opened[row][column] === walled[row][column]) return
      cells[column] = opened[row][column]
    }),
  )
}

/** Opens a way that was walled up, from both of its sides. */
export const openWay = (run: Run, { room, way }: Laid) => {
  if (!way) return
  const { door, to, by } = way
  const sides = [
    { room, exit: { door, to, by } },
    { room: to, exit: { door: by, to: room, by: door } },
  ]
  for (const side of sides) {
    const { exits } = run.castle.rooms[side.room]
    openDoor(run, side.room, side.exit.door)
    exits.push(side.exit)
  }
}

/** Where a side door of a room would be, seen from inside. */
export const faceOf = (run: Run, room: number, door: number) => {
  const { side, box } = planOf(run.castle.rooms[room].template).doors[door]
  const isLeft = side === "left"
  return {
    x: isLeft ? box.right : box.left,
    y: box.bottom,
    /** Which way it leads. */
    way: isLeft ? (-1 as const) : (1 as const),
    column: isLeft ? box.right / CELL : box.left / CELL - 1,
  }
}
