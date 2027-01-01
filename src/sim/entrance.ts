import { rooms as templates } from "./rooms"
import type { Run } from "./state"

/*
 * Each part of the castle begins in an entrance, and a run from the top in the front hall.
 * Nobody fights there and nothing is hidden, so an entrance counts as no room. Whoever has
 * to learn something does that in the room right behind it.
 */

type House = Pick<Run, "castle">

/** Whether this is an entrance, and no room that counts. */
export const isEntrance = ({ castle }: House, room: number): boolean =>
  templates[castle.rooms[room].template].kind === "start"

/** Whether it is an entrance, or the room behind it in which somebody learns. */
export const isAtBeginning = ({ castle }: House, room: number): boolean =>
  castle.rooms[room].away === 0

/** How many rooms of this part a ringer has been in. */
export const roomsSeen = (run: Pick<Run, "castle" | "rooms">): number =>
  run.rooms.filter(({ isVisited }, room) => isVisited && !isEntrance(run, room))
    .length
