import type { Box } from "@/src/sim/body"
import { rooms } from "@/src/sim/rooms"
import { type Plan, readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

const planOf = ({ castle, at }: Run): Plan =>
  readPicture(rooms[castle.rooms[at].template])

/** Where the doors of this room are that lead somewhere. */
export const openDoors = (run: Run): readonly Box[] =>
  run.rooms[run.at].doors.map(({ box }) => box)

/** The one that shuts behind the hero, if this is where the boss is. */
export const shutDoor = (run: Run): Box | undefined => {
  const isTrap = run.rooms[run.at].foes.some(({ kind }) => kindOf(kind).isBoss)
  if (!isTrap || run.enteredBy === null) return
  return planOf(run).doors[run.enteredBy]?.box
}
