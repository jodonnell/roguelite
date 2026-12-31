import type { Box } from "@/src/sim/body"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/** Where the doors of this room are that lead somewhere. */
export const openDoors = (run: Run): readonly Box[] =>
  run.rooms[run.at].doors.map(({ box }) => box)

/** The one that shuts behind the hero, if this is where the boss is. */
export const shutDoor = ({ castle, rooms: all, at, enteredBy }: Run) => {
  const isTrap = all[at].foes.some(({ kind }) => kindOf(kind).isBoss)
  if (!isTrap || enteredBy === null) return
  return readPicture(rooms[castle.rooms[at].template]).doors[enteredBy]?.box
}
