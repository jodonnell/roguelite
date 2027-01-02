import { enterRoom } from "./doors"
import { CELL } from "./grid"
import { callHunter } from "./hunter/bell"
import { doorsFrom, isBeforeLord, isOpenTo } from "./hunter/roads"
import { sillOf } from "./lordDoors"
import { rooms as templates } from "./rooms"
import type { Run } from "./state"

/** Right before the great door of this part's lord, or where the hunter comes at once. */
export type BeginsAt = "greatDoor" | "hunter"

/** So far from the door, its key opens it without a step. */
const FROM_SILL = 2.5 * CELL

/** Nobody is in this room, and nobody comes into it later. */
const empty = (run: Run, room: number) =>
  Object.assign(run.rooms[room], { foes: [], siege: null })

const beforeDoor = (run: Run) => {
  const door = run.lordDoors.find(({ isSmall }) => !isSmall)
  if (!door) throw new Error("This part has no great door")
  empty(run, door.room)
  const way = door.side === "left" ? 1 : -1
  const x = sillOf(door) + way * FROM_SILL
  enterRoom(run, door.room, { x, y: door.box.bottom })
  run.hero.facing = way === 1 ? -1 : 1
}

const withHunter = (run: Run) => {
  const all = run.rooms
    .map((_, room) => room)
    .filter(
      (room) =>
        isOpenTo(run, room) &&
        !isBeforeLord(run, room) &&
        [...doorsFrom(run, room).values()].includes(1),
    )
  const kindOf = (room: number) =>
    templates[run.castle.rooms[room].template].kind
  const room = all.find((one) => kindOf(one) === "hall") ?? all[0]
  if (room === undefined) throw new Error("The hunter can get nowhere")
  empty(run, room)
  enterRoom(run, room, run.castle.rooms[room].exits[0].door)
  callHunter(run)
}

/** Takes a run that is about to begin to another place than the entrance of its part. */
export const beginAt = (run: Run, where: BeginsAt) =>
  where === "greatDoor" ? beforeDoor(run) : withHunter(run)
