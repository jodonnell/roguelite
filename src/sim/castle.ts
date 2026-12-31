import { draw, type Keeper, pick } from "./random"
import { type RoomName, rooms } from "./rooms"
import { type Kind, readPicture, type Side, SIDES } from "./rooms/template"

const HALLS = 8
const TREASURES = 2
/** The boss is at least this many doors away. */
const LEAST_WAY_TO_BOSS = 5
/** New halls grow from one of the last few, which makes a long castle. */
const GROWS_FROM = 4
/** One in this many neighbours gets a door between them, for a way round. */
const SHORTCUT_ODDS = 3

type CastleRoom = {
  template: RoomName
  /** Its place on the map. */
  column: number
  row: number
  /** The number of the room behind each door. */
  exits: Partial<Record<Side, number>>
  /** How many doors it is away from the start. */
  away: number
}

export type Castle = Readonly<{
  rooms: readonly Readonly<CastleRoom>[]
  start: number
  boss: number
}>

export const OPPOSITE: Record<Side, Side> = {
  left: "right",
  right: "left",
  top: "bottom",
  bottom: "top",
}
const WAY: Record<Side, readonly [number, number]> = {
  left: [-1, 0],
  right: [1, 0],
  top: [0, -1],
  bottom: [0, 1],
}

type Place = Omit<CastleRoom, "template" | "away"> & { kind: Kind }
type Gap = Readonly<{ from: number; side: Side }>

const templates = (Object.keys(rooms) as RoomName[]).map((name) => ({
  name,
  kind: rooms[name].kind,
  doors: readPicture(rooms[name].picture).doors,
}))

const neighbour = (places: readonly Place[], { from, side }: Gap): number => {
  const [right, down] = WAY[side]
  const { column, row } = places[from]
  return places.findIndex(
    (place) => place.column === column + right && place.row === row + down,
  )
}

const gapsAround = (
  places: readonly Place[],
  from: readonly number[],
  sides: readonly Side[],
): Gap[] =>
  from
    .flatMap((room) => sides.map((side) => ({ from: room, side })))
    .filter((gap) => neighbour(places, gap) < 0)

const link = (places: Place[], { from, side }: Gap, to: number) => {
  places[from].exits[side] = to
  places[to].exits[OPPOSITE[side]] = from
}

const addRoom = (places: Place[], gap: Gap, kind: Kind) => {
  const [right, down] = WAY[gap.side]
  const { column, row } = places[gap.from]
  places.push({ kind, column: column + right, row: row + down, exits: {} })
  link(places, gap, places.length - 1)
}

const distancesFrom = (places: readonly Place[], start: number): number[] => {
  const found: number[] = []
  found[start] = 0
  const open = [start]
  for (const room of open) {
    for (const next of Object.values(places[room].exits)) {
      if (found[next] !== undefined) continue
      found[next] = found[room] + 1
      open.push(next)
    }
  }
  return found
}

/** Lays the rooms out on the map, or gives up if the boss has no far place. */
const layOut = (keeper: Keeper): Place[] | null => {
  const places: Place[] = [{ kind: "start", column: 0, row: 0, exits: {} }]
  const placed = () => places.map((_, room) => room)

  for (let i = 0; i < HALLS; i += 1) {
    const gaps = gapsAround(places, placed().slice(-GROWS_FROM), SIDES)
    if (gaps.length === 0) return null
    addRoom(places, pick(keeper, gaps), "hall")
  }
  const halls = placed()
  for (const from of halls) {
    for (const side of ["right", "bottom"] as const) {
      const to = neighbour(places, { from, side })
      if (to < 0 || places[from].exits[side] !== undefined) continue
      if (draw(keeper, SHORTCUT_ODDS) === 0) link(places, { from, side }, to)
    }
  }
  for (let i = 0; i < TREASURES; i += 1) {
    const gaps = gapsAround(places, halls, SIDES)
    if (gaps.length === 0) return null
    addRoom(places, pick(keeper, gaps), "treasure")
  }

  const away = distancesFrom(places, 0)
  const farthest = Math.max(LEAST_WAY_TO_BOSS - 1, ...away)
  const gaps = gapsAround(places, halls, ["left", "right"]).filter(
    ({ from }) => away[from] === farthest,
  )
  if (gaps.length === 0) return null
  addRoom(places, pick(keeper, gaps), "boss")
  return places
}

/** Gives each place a room with the right doors, each as seldom as possible. */
const furnish = (keeper: Keeper, places: readonly Place[]): CastleRoom[] => {
  const uses = new Map<RoomName, number>()
  const usesOf = (name: RoomName) => uses.get(name) ?? 0
  const away = distancesFrom(places, 0)
  return places.map(({ kind, exits, column, row }, room) => {
    const fitting = templates.filter(
      (template) =>
        template.kind === kind &&
        SIDES.every(
          (side) => exits[side] === undefined || template.doors[side],
        ),
    )
    const least = Math.min(...fitting.map(({ name }) => usesOf(name)))
    const { name } = pick(
      keeper,
      fitting.filter((template) => usesOf(template.name) === least),
    )
    uses.set(name, least + 1)
    return { template: name, column, row, exits, away: away[room] }
  })
}

export const buildCastle = (keeper: Keeper): Castle => {
  let places = layOut(keeper)
  while (!places) places = layOut(keeper)
  return {
    rooms: furnish(keeper, places),
    start: 0,
    boss: places.length - 1,
  }
}
