import type { Box } from "@/src/sim/body"
import { rooms } from "@/src/sim/rooms"
import { readPicture, SIDES } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/** Where the doors of this room are that lead somewhere. */
const doorsOf = ({ castle, at }: Run) => {
  const { template, exits } = castle.rooms[at]
  const { doors } = readPicture(rooms[template].picture)
  return SIDES.filter((side) => exits[side] !== undefined).flatMap((side) => {
    const door = doors[side]
    return door ? [{ side, door }] : []
  })
}

export const openDoors = (run: Run): readonly Box[] =>
  doorsOf(run).map(({ door }) => door)

/** The one that shuts behind the hero, if this is where the boss is. */
export const shutDoor = (run: Run): Box | undefined => {
  const isTrap = run.rooms[run.at].foes.some(({ kind }) => kindOf(kind).isBoss)
  if (!isTrap) return
  return doorsOf(run).find(({ side }) => side === run.enteredBy)?.door
}
