import { addNook, type Castle } from "@/src/sim/castle"
import { NO_INPUT } from "@/src/sim/input"
import { draw, type Keeper, pick } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { GUEST_MARK, readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import type { Company, Guest, Known, Spot } from "./folk"
import { type FolkName, folk, folkOf } from "./index"
import { AT_SUPPER } from "./supper"
import { endedOf } from "./tales"

/** One castle in so many has nobody in it to talk to. */
const ALONE_ODDS = 5
/** So many tales are told at a time: another one begins when one has ended. */
const MOST_TALES = 3
/** One in so many castles has a supper in it, after the first. */
const SUPPER_ODDS = 7
/** One in so many times it is somebody whose tale is over. */
const OLD_ODDS = 5

export const createCompany = (
  at: number,
  known: Known | undefined,
): Company => ({
  known: Object.fromEntries(
    Object.entries(known ?? {}).map(([name, memory]) => [
      name,
      { ...memory, names: [...memory.names] },
    ]),
  ),
  guests: [],
  past: [],
  isThere: known !== undefined,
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

/** Those who come together in a castle, and where they do. */
type Party = Readonly<{ names: readonly FolkName[]; home: RoomName }>

/**
 * Who is in the next castle. Once all tales are over, all of them sit down to a supper,
 * and now and then once more.
 */
export const chooseParty = (
  keeper: Keeper,
  family: Known,
  ...before: readonly (readonly Guest[] | undefined)[]
): Party | null => {
  // Nobody is met twice by the same heir.
  const met = before.flatMap((guests) => guests?.map(({ name }) => name) ?? [])
  const known = Object.fromEntries(
    Object.entries(family).map(([name, memory]) => [
      name,
      met.includes(name as FolkName) ? { ...memory, away: 0 } : memory,
    ]),
  ) as Known
  const names = Object.keys(folk) as FolkName[]
  const areAllTold = endedOf(known).length === names.length
  const isFirst = names.every((name) => !known[name]?.suppers)
  if (areAllTold && (isFirst || draw(keeper, SUPPER_ODDS) === 0)) {
    return { names, home: "laidTable" }
  }
  const name = chooseGuest(keeper, known)
  return name ? { names: [name], home: folkOf(name).home } : null
}

/** The castle with a nook for them, if it fits. */
export const makeRoomFor = (
  keeper: Keeper,
  castle: Castle,
  party: Party | null,
): Castle => (party ? addNook(keeper, castle, party.home) : castle)

/** Has them live in the last room, if that is a nook. */
export const seatGuests = (run: Run, party: Party | null) => {
  const room = run.castle.rooms.length - 1
  const template = rooms[run.castle.rooms[room].template]
  if (!party || template.kind !== "nook") return
  const seats = readPicture(template).marks.filter(
    ({ mark }) => mark === GUEST_MARK,
  )
  party.names.forEach((name, i) => {
    const guest = createGuest(run, name, { room, ...seats[i] })
    if (party.names.length > 1) guest.state = AT_SUPPER
    run.folk.guests.push(guest)
  })
}
