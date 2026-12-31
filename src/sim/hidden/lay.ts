import { boldnessAt } from "@/src/sim/climb"
import { draw, type Keeper } from "@/src/sim/random"
import { createRoom } from "@/src/sim/room"
import { rooms as templates } from "@/src/sim/rooms"
import { type RoomTemplate, wayOf } from "@/src/sim/rooms/template"
import { planOf } from "@/src/sim/secrets/open"
import { shuffled, spotsIn } from "@/src/sim/secrets/places"
import { put } from "@/src/sim/secrets/secret"
import { mapOf, placeKey } from "@/src/sim/secrets/ways"
import type { Run } from "@/src/sim/state"
import type { Lore } from "./lore"
import { HIDDEN_NAMES, type HiddenName } from "./names"
import { hiddenRooms } from "./ways"

/** So many are in one castle at most, with the room behind a room. */
const MOST = 2

const kindIn = ({ castle }: Run, room: number): RoomTemplate["kind"] =>
  templates[castle.rooms[room].template].kind

/** The rooms where nobody lives, waits or keeps something else. */
const hostsIn = (run: Run): number[] => {
  const { castle, secrets, folk, finds } = run
  const taken = new Set([
    castle.start,
    castle.boss,
    castle.lodger,
    finds.seller?.room,
    ...folk.guests.map(({ room }) => room),
    ...secrets.laid.flatMap(({ room, sign, way, keptIn }) => [
      room,
      sign?.room,
      way?.to,
      keptIn,
    ]),
  ])
  return castle.rooms.flatMap((_, room) => {
    const kind = kindIn(run, room)
    const isOther = kind === "nook" || kind === "hidden"
    return taken.has(room) || isOther || run.rooms[room].siege ? [] : [room]
  })
}

type Fit = Readonly<{ door: number; column: number; row: number }>

/** Where on the map it can go, so that one of its doors is at a screen of this room. */
const fitsBy = (run: Run, kind: HiddenName, host: number): Fit[] => {
  const map = mapOf(run)
  const plan = planOf(kind)
  const { column, row } = run.castle.rooms[host]
  return run.rooms[host].screens.flatMap((at) =>
    plan.doors.flatMap(({ side, screen }, door) => {
      const [right, down] = wayOf(side)
      const place = {
        column: column + at.column - right - screen.column,
        row: row + at.row - down - screen.row,
      }
      const isFree = plan.screens.every(
        (one) =>
          !map.has(
            placeKey({
              column: place.column + one.column,
              row: place.row + one.row,
            }),
          ),
      )
      return isFree ? [{ door, ...place }] : []
    }),
  )
}

const layIn = (
  run: Run,
  keeper: Keeper,
  kind: HiddenName,
  host: number,
): boolean => {
  const { way, aside, over } = hiddenRooms[kind]
  const [fit] = shuffled(keeper, fitsBy(run, kind, host))
  if (!fit) return false
  const [spot] = shuffled(keeper, spotsIn(run, host, { aside, over }))
  if (!spot) return false
  const { door, ...place } = fit
  const { away } = run.castle.rooms[host]
  const to = run.castle.rooms.length
  const plan = planOf(kind)
  run.castle = {
    ...run.castle,
    rooms: [
      ...run.castle.rooms,
      { template: kind, ...place, exits: [], away: away + 1 },
    ],
  }
  const { startColor } = run.rooms[run.castle.boss]
  const { furniture }: RoomTemplate = templates[kind]
  const room = createRoom(plan, [plan.doors[door]], startColor, furniture)
  room.boldness = boldnessAt(away + 1, run.castle)
  // It is painted with its door, but has none that anybody could know of.
  room.painted = { grid: room.grid, doors: room.doors }
  room.doors = []
  run.rooms.push(room)
  const piece = put({ run }, host, way, spot)
  run.hidden.ways.push({ kind, room: host, piece, to, door })
  return true
}

/** Those that the family hasn't seen come first. */
const inOrder = (keeper: Keeper, { seen }: Lore): HiddenName[] => {
  const names = shuffled(keeper, HIDDEN_NAMES)
  const isNew = (name: HiddenName) => !seen.includes(name)
  return [...names.filter(isNew), ...names.filter((name) => !isNew(name))]
}

/** Hides one or two rooms in the castle, if there is anybody who could tell of them. */
export const placeHidden = (run: Run) => {
  const { lore, ways } = run.hidden
  // The first castle teaches, and one can't learn two things at a time.
  if (!lore || run.gone === 0) return
  // From numbers of its own, so that a run is as it would be without them.
  const keeper = { random: (run.random ^ 0x41dde7) >>> 0 }
  const isThere = run.castle.rooms.filter(
    (_, room) => kindIn(run, room) === "hidden",
  ).length
  const count = Math.min(MOST - isThere, 1 + draw(keeper, MOST))
  for (const kind of inOrder(keeper, lore)) {
    if (ways.length >= count) return
    const free = hostsIn(run).filter((room) =>
      ways.every((way) => way.room !== room),
    )
    shuffled(keeper, free).some((host) => layIn(run, keeper, kind, host))
  }
}
