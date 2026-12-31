import { addNook, type Castle } from "@/src/sim/castle"
import { NO_INPUT } from "@/src/sim/input"
import { draw, type Keeper, pick } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { GUEST_MARK, readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import type { Company, Guest, Known, Spot } from "./folk"
import { type FolkName, folk, folkOf } from "./index"
import { endedOf } from "./memory"

/** One castle in so many has nobody in it to talk to. */
const ALONE_ODDS = 5
/** So many tales are told at a time: another one begins when one has ended. */
const MOST_TALES = 3
/** One in so many times it is somebody whose tale is over. */
const OLD_ODDS = 5

export const createCompany = (at: number, known: Known = {}): Company => ({
  known: Object.fromEntries(
    Object.entries(known).map(([name, memory]) => [
      name,
      { ...memory, names: [...memory.names] },
    ]),
  ),
  guests: [],
  talk: null,
  boons: [],
  changed: null,
  wards: 0,
  at,
  seen: [at],
  held: NO_INPUT,
})

export const createGuest = (
  run: Run,
  name: FolkName,
  { room, x, y }: Spot & { room: number },
): Guest => {
  const guest: Guest = {
    name,
    room,
    x,
    y,
    wasX: x,
    wasY: y,
    state: "",
    steps: 0,
    counts: {},
    hasTold: false,
    did: "left",
    chats: 0,
    isPoked: 0,
    trail: [],
  }
  folkOf(name).arrive?.(run, guest)
  return guest
}

/**
 * Who lives in the next castle, if anybody does. Never the same one twice in a row, and
 * rather those who still have something to tell.
 */
export const chooseGuest = (keeper: Keeper, known: Known): FolkName | null => {
  const isKnown = Object.keys(known).length > 0
  if (isKnown && draw(keeper, ALONE_ODDS) === 0) return null
  const names = Object.keys(folk) as FolkName[]
  const ended = endedOf(known)
  const begun = names.filter((name) => known[name] && !ended.includes(name))
  const fresh = names.filter((name) => !known[name])
  const isRested = (name: FolkName) => known[name]?.away !== 0
  const old = ended.filter(isRested)
  const tales = [
    ...begun.filter(isRested),
    ...(begun.length < MOST_TALES ? fresh : []),
  ]
  const isOld = old.length > 0 && draw(keeper, OLD_ODDS) === 0
  const choice = isOld || tales.length === 0 ? old : tales
  return choice.length > 0 ? pick(keeper, choice) : null
}

/** The castle with a nook for this one, if it fits. */
export const makeRoomFor = (
  keeper: Keeper,
  castle: Castle,
  name: FolkName | null,
): Castle => (name ? addNook(keeper, castle, folkOf(name).home) : castle)

/** Has somebody live in the last room, if that is a nook. */
export const seatGuest = (run: Run, name: FolkName | null) => {
  const room = run.castle.rooms.length - 1
  const template = rooms[run.castle.rooms[room].template]
  if (!name || template.kind !== "nook") return
  const seat = readPicture(template).marks.find(
    ({ mark }) => mark === GUEST_MARK,
  )
  if (!seat) throw new Error(`Nobody can live in ${template.name}`)
  run.folk.guests.push(createGuest(run, name, { room, x: seat.x, y: seat.y }))
}
