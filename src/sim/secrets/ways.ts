import { CELL } from "@/src/sim/grid"
import { WALL_HIGH } from "@/src/sim/furniture/thinWall"
import { type Door, wayOf } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { planOf } from "@/src/sim/rooms/plans"
import { faceOf } from "./open"
import { spotsIn } from "./places"

/** A side door of a room that was walled up, and the place on the map behind it. */
export type Walled = Readonly<{
  room: number
  door: number
  side: Door["side"]
  column: number
  row: number
}>

export const placeKey = ({ column, row }: { column: number; row: number }) =>
  `${column},${row}`

/** Which room is at each place on the map. */
export const mapOf = ({ castle, rooms }: Run) =>
  new Map(
    castle.rooms.flatMap((place, room) =>
      rooms[room].screens.map(({ column, row }) => [
        placeKey({ column: place.column + column, row: place.row + row }),
        room,
      ]),
    ),
  )

/** All side doors of a room that are walled up, and that a hero can walk up to. */
export const walledDoors = (run: Run, room: number): Walled[] => {
  // Nobody slips out through a wall where the gates come down.
  if (run.rooms[room].siege) return []
  const { template, exits, ...place } = run.castle.rooms[room]
  const walled = planOf(template).doors.flatMap(({ side, screen }, door) => {
    if (side !== "left" && side !== "right") return []
    return exits.some((exit) => exit.door === door)
      ? []
      : [{ side, screen, door }]
  })
  if (walled.length === 0) return []
  const spots = spotsIn(run, room, { aside: 0, over: WALL_HIGH })
  return walled.flatMap(({ side, screen, door }) => {
    const { column, y } = faceOf(run, room, door)
    const isFree = spots.some(
      (spot) => spot.y === y && Math.floor(spot.x / CELL) === column,
    )
    if (!isFree) return []
    const [across] = wayOf(side)
    return [
      {
        room,
        door,
        side,
        column: place.column + screen.column + across,
        row: place.row + screen.row,
      },
    ]
  })
}
