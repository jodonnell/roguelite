import type { Box } from "@/src/sim/body"
import { rooms } from "@/src/sim/rooms"
import { type Door, readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

const doorsAt = ({ castle, at }: Run) =>
  readPicture(rooms[castle.rooms[at].template]).doors

/** Where the doors of this room are that lead somewhere. */
export const openDoors = (run: Run): readonly Box[] => {
  const doors = doorsAt(run)
  return run.castle.rooms[run.at].exits.map(({ door }) => doors[door].box)
}

/** The one that shuts behind the hero, if this is where the boss is. */
export const shutDoor = (run: Run): Door | undefined => {
  const { enteredBy, rooms: all, at } = run
  const isTrap = all[at].foes.some(({ kind }) => kindOf(kind).isBoss)
  return isTrap && enteredBy !== null ? doorsAt(run)[enteredBy] : undefined
}
