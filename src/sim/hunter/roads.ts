import { NO_WAY_BACK } from "@/src/sim/doors"
import { wayTo } from "@/src/sim/hidden/hidden"
import { rooms as templates } from "@/src/sim/rooms"
import type { Kind } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"

/*
 * Where the hunter can go: through the doors of the map, and through nothing else. The
 * first room of a part, the halls of its lords and all that is hidden are closed to it,
 * and so is a room while its gates are shut.
 */

const CLOSED: readonly Kind[] = ["start", "trial", "first", "boss", "hidden"]

type House = Pick<Run, "castle" | "rooms" | "hidden">

/** Whether it may be in a room at all. */
export const isOpenTo = ({ castle, rooms }: House, room: number): boolean => {
  if (room === castle.start || room === castle.boss) return false
  if (room === castle.lodger || rooms[room].siege?.state === "shut")
    return false
  return !CLOSED.includes(templates[castle.rooms[room].template].kind)
}

/** The rooms next to one, as far as doors that are there lead to them. */
const nextTo = (run: House, room: number): number[] => {
  const ways = run.castle.rooms[room].exits
    .filter(({ by }) => by !== NO_WAY_BACK)
    .map(({ to }) => to)
  // Who is hidden is as near as the room that one gets there from.
  const hidden = wayTo(run as Run, room)
  return hidden ? [...ways, hidden.room] : ways
}

/** How many doors there are from a room to each that it can get to from there. */
export const doorsFrom = (run: House, room: number): Map<number, number> => {
  const found = new Map([[room, 0]])
  for (const [here, far] of found) {
    for (const next of nextTo(run, here)) {
      if (!found.has(next) && isOpenTo(run, next)) found.set(next, far + 1)
    }
  }
  return found
}

/** The rooms before the halls of lords. It keeps away from those, unless it hunts. */
export const isBeforeLord = ({ castle }: House, room: number): boolean =>
  [castle.boss, castle.lodger].some(
    (hall) =>
      hall !== null && castle.rooms[hall].exits.some(({ to }) => to === room),
  )
