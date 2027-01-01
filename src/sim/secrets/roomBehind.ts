import { boldnessAt } from "@/src/sim/climb"
import { createRoom } from "@/src/sim/room"
import { rooms as templates } from "@/src/sim/rooms"
import { planOf } from "@/src/sim/rooms/plans"
import { faceOf } from "./open"
import { shuffled } from "./places"
import { laidWith, put, type SecretKind } from "./secret"
import { mapOf, placeKey, walledDoors } from "./ways"

/** The room that stays where it is, and that no castle is laid out with. */
const HIDDEN = "stillKitchen"
/** How far over the floor its pane hangs, right before the great window. */
const HANGS = 82

export const roomBehind: SecretKind = {
  sign: "The outline of a door in a wall, with warm light in its cracks.",
  answer:
    "Dash through it, or strike it a few times. There is a room behind it.",
  lay(site) {
    const { run, keeper, rooms } = site
    const map = mapOf(run)
    const free = rooms
      .flatMap((room) => walledDoors(run, room))
      .filter((one) => !map.has(placeKey(one)))
    const [walled] = shuffled(keeper, free)
    if (!walled) return null
    const { room, door, side, column, row } = walled
    const plan = planOf(HIDDEN)
    const by = plan.doors.findIndex((one) => one.side !== side)
    const to = run.castle.rooms.length
    const { away } = run.castle.rooms[room]
    run.castle = {
      ...run.castle,
      rooms: [
        ...run.castle.rooms,
        {
          template: HIDDEN,
          column,
          row,
          exits: [],
          away: away + 1,
        },
      ],
    }
    const { furniture } = templates[HIDDEN]
    const { startColor } = run.rooms[run.castle.boss]
    const hidden = createRoom(plan, [plan.doors[by]], startColor, furniture)
    hidden.riches = run.rooms[room].riches
    hidden.boldness = boldnessAt(away + 1, run.castle, run.part)
    // It is painted with its door open, but has none that anybody could know of.
    hidden.painted = { grid: hidden.grid, doors: hidden.doors }
    hidden.doors = []
    run.rooms.push(hidden)
    const [window] = hidden.pieces
    const face = faceOf(run, room, door)
    const part = put(site, room, "litDoor", face, { vx: face.way })
    const keepsake = put(site, to, "keepsake", {
      x: window.x,
      y: window.y - HANGS,
    })
    return laidWith({
      kind: "roomBehind",
      room,
      parts: [part],
      keepsake,
      keptIn: to,
      way: { door, to, by, mate: -1 },
    })
  },
}
