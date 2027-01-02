import { keysOf } from "@/src/sim/candles/keys"
import { waysHomeOf } from "@/src/sim/homeward"
import type { Run } from "@/src/sim/state"

/*
 * What the map knows, whatever it looks like: which rooms are on it, and what sign each
 * of them has. Always there are the boss and the ways home. Anything else comes onto it
 * as soon as somebody has been in the room, or right before it.
 */

/** What a room is marked with. Each is explained below the large map. */
export type Sign = "boss" | "home" | "waves" | "key"

const isLordsHall = ({ castle }: Run, room: number) =>
  room === castle.boss || room === castle.lodger

/** Whether somebody has a key to the door of the boss there: see `candles/`. */
export const hasKey = (run: Run, room: number): boolean =>
  keysOf(run).some((key) => key.room === room && !key.isFound)

const isHomeward = (run: Run, room: number) =>
  waysHomeOf(run).some((way) => way.room === room)

/** Whether its gates will come down, or have. Most second waves come without any. */
const willLock = ({ rooms }: Run, room: number) => {
  const { siege } = rooms[room]
  return !!siege && siege.state !== "won" && siege.gates.length > 0
}

/** The sign of a room, if it needs one. A boss that has fallen has none any more. */
export const signOf = (run: Run, room: number): Sign | null => {
  if (isLordsHall(run, room) && run.rooms[room].color < 1) return "boss"
  if (hasKey(run, room)) return "key"
  if (isHomeward(run, room)) return "home"
  return willLock(run, room) ? "waves" : null
}

/** The rooms that are on the map, by their numbers. */
export const roomsOnMap = (run: Run): number[] => {
  const { castle, rooms } = run
  return castle.rooms.flatMap(({ exits }, room) =>
    rooms[room].isVisited ||
    exits.some(({ to }) => rooms[to].isVisited) ||
    room === castle.boss ||
    isHomeward(run, room) ||
    hasKey(run, room)
      ? [room]
      : [],
  )
}
