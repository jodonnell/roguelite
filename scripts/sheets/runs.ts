import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/ringers"
import { hasRoom, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import {
  readPicture,
  isHighUp,
  trapsOf,
  type RoomTemplate,
} from "@/src/sim/rooms/template"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"

const FLOOR_ROW = 14
export const HALL_FLOOR = FLOOR_ROW * CELL

const HALL = Array.from({ length: 18 }, (_, row) => {
  if (row >= FLOOR_ROW) return "#".repeat(32)
  return row === FLOOR_ROW - 1
    ? `${".".repeat(10)}@${".".repeat(21)}`
    : ".".repeat(32)
}).join("\n")

const plainRun = (hero: HeroName, seed: number, part = 0): Run => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const random = seedRandom(seed)
  return startRun({
    random,
    ringer,
    color: 0,
    stats: statsOf(ringer, {}),
    part,
  })
}

export const emptyHall = (hero: HeroName): Run => {
  const run = plainRun(hero, 1)
  const plan = readPicture(HALL)
  run.rooms[run.at] = createRoom(plan, [], 0)
  // The map asks for each door that the castle knows of.
  Object.assign(run.castle.rooms[run.at], { exits: [] })
  const start = plan.marks.find(({ mark }) => mark === "@")
  Object.assign(run.hero, { x: start?.x, y: start?.y, isGrounded: true })
  return run
}

/** The part that a room is seen in, if none is asked for: the first that has it. */
const homeOf = (name: RoomName) =>
  Math.max(
    0,
    parts.findIndex(({ boss }, part) => boss === name || hasRoom(part, name)),
  )

/** A castle of nothing but this room, with all that is in it. */
export const runInRoom = (
  name: RoomName,
  hero: HeroName,
  seed: number,
  part = homeOf(name),
): Run => {
  const isHall = rooms[name].kind === "boss"
  const run = plainRun(hero, seed, part)
  const template: RoomTemplate = rooms[name]
  const plan = readPicture(template)
  // One comes into the hall of a lord from the left, and its other door is a wall.
  const used = plan.doors.filter(({ side }) => !isHall || side !== "right")
  // Doors open into the dark, as they do in the game.
  const room = createRoom(
    plan,
    used,
    0,
    template.furniture,
    trapsOf(template),
    isHighUp(template),
  )
  room.isVisited = true
  const { castle, rooms: built } = run
  // Each of them leads to the other room there is.
  const exits = used.map((one) => {
    const door = plan.doors.indexOf(one)
    return { door, to: 1, by: door }
  })
  const place = { column: seed, row: 0, exits, away: 0, template: name }
  const { exits: ways, ...boss } = castle.rooms[castle.boss]
  const last = { ...boss, exits: ways.map((way) => ({ ...way, to: 0 })) }
  Object.assign(run, {
    at: 0,
    rooms: [room, built[castle.boss]],
    castle: {
      rooms: [place, last],
      start: 0,
      boss: isHall ? 0 : 1,
    },
  })
  run.finds.seller = null
  // Its secrets are in rooms that aren't there, and so are the ways of the hunter.
  run.secrets.laid = []
  run.hunter = null
  return run
}
