import { draw, type Keeper, pick } from "./random"
import { type RoomName, rooms } from "./rooms"
import {
  type Door,
  isSameScreen,
  type Kind,
  type Plan,
  readPicture,
  type Screen,
  screenAt,
  type Side,
  wayOf,
} from "./rooms/template"
import { showsWayOn } from "./waysOn"

/** The halls take up about this many screens, however large each is. */
const HALL_SCREENS = 8
/** A larger hall counts as no more than this, or there would be few others. */
const MOST_COUNTED = 4
const TREASURES = 2
/** So many rooms with traps there are, or one more. None is in the only way on. */
const TRAP_ROOMS = 2
/** The boss is at least this many screens away. */
const LEAST_WAY_TO_BOSS = 5
/** New halls grow from one of the last few, which makes a long castle. */
const GROWS_FROM = 4
/** One in this many pairs of doors that meet is open, for a way round. */
const SHORTCUT_ODDS = 2

/** Doors are counted as in the plan of their room. */
type Exit = Readonly<{
  door: number
  /** The number of the room behind it, and by which door one comes into that. */
  to: number
  by: number
}>

type CastleRoom = {
  template: RoomName
  /** The place of its top left screen on the map. */
  column: number
  row: number
  exits: Exit[]
  /** How many screens it is away from the start, on the shortest way to it. */
  away: number
}

export type Castle = Readonly<{
  rooms: readonly Readonly<CastleRoom>[]
  start: number
  boss: number
}>

const OPPOSITE: Record<Side, Side> = {
  left: "right",
  right: "left",
  top: "bottom",
  bottom: "top",
}

type Template = Readonly<{ name: RoomName; kind: Kind; plan: Plan }>
type Place = Omit<CastleRoom, "away" | "template"> & { template: Template }
type Gap = Readonly<{ from: number; door: number }>
/** A room that fits in a gap: which one, where, and by which door. */
type Fit = Readonly<{ gap: Gap; template: Template; at: Screen; by: number }>

const templates: readonly Template[] = (Object.keys(rooms) as RoomName[]).map(
  (name) => ({
    name,
    kind: rooms[name].kind,
    plan: readPicture(rooms[name]),
  }),
)
const countOf = ({ plan }: Template) =>
  Math.min(MOST_COUNTED, plan.screens.length)

const add = (a: Screen, b: Screen): Screen => ({
  column: a.column + b.column,
  row: a.row + b.row,
})
/** The place on the map that a door leads to. */
const behind = (at: Screen, { side, screen }: Door): Screen => {
  const [column, row] = wayOf(side)
  return add(add(at, screen), { column, row })
}

/** One number for each place on the map, as no castle is that wide. */
const MAP_WIDE = 1000
const keyOf = ({ column, row }: Screen) =>
  (row + MAP_WIDE / 2) * MAP_WIDE + column + MAP_WIDE / 2
const screenOf = (key: number): Screen => ({
  column: (key % MAP_WIDE) - MAP_WIDE / 2,
  row: Math.floor(key / MAP_WIDE) - MAP_WIDE / 2,
})

/** Which room each place on the map belongs to. */
const mapOf = (places: readonly Place[]) =>
  new Map(
    places.flatMap((place, room) =>
      place.template.plan.screens.map(
        (screen) => [keyOf(add(place, screen)), room] as const,
      ),
    ),
  )

const gapsOf = (places: readonly Place[], from: readonly number[]): Gap[] =>
  from.flatMap((room) => {
    const { template, exits } = places[room]
    return template.plan.doors.flatMap((_, door) =>
      exits.some((exit) => exit.door === door) ? [] : [{ from: room, door }],
    )
  })

/**
 * The first hall is at a side of the first room, where nobody overlooks it. All else
 * that is added there goes up or down, so that no door at its sides leads to an end.
 */
const isGoodGap = (places: readonly Place[], { from, door }: Gap) => {
  if (from > 0) return true
  const { side } = places[from].template.plan.doors[door]
  const isAtSide = side === "left" || side === "right"
  return isAtSide === (places.length === 1)
}

const fitsIn = (
  places: readonly Place[],
  gaps: readonly Gap[],
  kind: Kind,
  mostScreens = Infinity,
): Fit[] => {
  const map = mapOf(places)
  const ofKind = templates.filter(
    (one) => one.kind === kind && countOf(one) <= mostScreens,
  )
  return gaps.flatMap((gap) => {
    const { template: here } = places[gap.from]
    const door = here.plan.doors[gap.door]
    const to = behind(places[gap.from], door)
    if (map.has(keyOf(to))) return []
    return ofKind.flatMap((template) =>
      template.plan.doors.flatMap(({ side, screen }, by) => {
        if (side !== OPPOSITE[door.side]) return []
        const at = {
          column: to.column - screen.column,
          row: to.row - screen.row,
        }
        const isFree = template.plan.screens.every(
          (one) => !map.has(keyOf(add(at, one))),
        )
        return isFree ? [{ gap, template, at, by }] : []
      }),
    )
  })
}

const link = (places: Place[], { from, door }: Gap, to: number, by: number) => {
  places[from].exits.push({ door, to, by })
  places[to].exits.push({ door: by, to: from, by: door })
}

/** Puts a room in one of the gaps, one that is there as seldom as possible. */
const addRoom = (
  keeper: Keeper,
  places: Place[],
  fits: readonly Fit[],
): boolean => {
  if (fits.length === 0) return false
  const gap = pick(keeper, [...new Set(fits.map((fit) => fit.gap))])
  const usesOf = ({ name }: Template) =>
    places.filter(({ template }) => template.name === name).length
  const here = fits.filter((fit) => fit.gap === gap)
  const least = Math.min(...here.map(({ template }) => usesOf(template)))
  const seldom = here.filter(({ template }) => usesOf(template) === least)
  // First which room, so that one with many doors isn't there more often.
  const template = pick(keeper, [...new Set(seldom.map((fit) => fit.template))])
  const { at, by } = pick(
    keeper,
    seldom.filter((fit) => fit.template === template),
  )
  places.push({ template, ...at, exits: [] })
  link(places, gap, places.length - 1, by)
  return true
}

/** Opens some of the doors that meet, for ways round. */
const addShortcuts = (keeper: Keeper, places: Place[]) => {
  const map = mapOf(places)
  for (const gap of gapsOf(
    places,
    places.map((_, room) => room),
  )) {
    const { template, exits } = places[gap.from]
    const door = template.plan.doors[gap.door]
    if (exits.some((exit) => exit.door === gap.door)) continue
    const to = behind(places[gap.from], door)
    const room = map.get(keyOf(to))
    if (room === undefined) continue
    const by = places[room].template.plan.doors.findIndex(
      (other) =>
        other.side === OPPOSITE[door.side] &&
        isSameScreen(add(places[room], other.screen), to),
    )
    // Each pair is met from both sides, and only one of them counts.
    if (by < 0 || door.side === "left" || door.side === "top") continue
    if (draw(keeper, SHORTCUT_ODDS) === 0) link(places, gap, room, by)
  }
}

/** How far each place on the map is from the start, by the ways there are. */
const distancesIn = (places: readonly Place[]): Map<number, number> => {
  const map = mapOf(places)
  const [start] = places
  const here = start.template.plan.marks.find(({ mark }) => mark === "@")
  const first = here ? screenAt(here.x, here.y - 1) : { column: 0, row: 0 }
  const found = new Map([[keyOf(add(start, first)), 0]])
  for (const [key, far] of found) {
    const { column, row } = screenOf(key)
    const room = map.get(key)
    if (room === undefined) continue
    const { template, exits } = places[room]
    const steps = (["left", "right", "top", "bottom"] as const).flatMap(
      (side) => {
        const [right, down] = wayOf(side)
        const next = keyOf({ column: column + right, row: row + down })
        const isOpen =
          map.get(next) === room ||
          exits.some(({ door }) => {
            const way = template.plan.doors[door]
            const at = keyOf(add(places[room], way.screen))
            return way.side === side && at === key
          })
        return isOpen ? [next] : []
      },
    )
    for (const next of steps) if (!found.has(next)) found.set(next, far + 1)
  }
  return found
}

/** How far each room is from the start, to where one first comes into it. */
const awayOf = (places: readonly Place[]): number[] => {
  const distances = distancesIn(places)
  return places.map((place) =>
    Math.min(
      ...place.template.plan.screens.map(
        (screen) => distances.get(keyOf(add(place, screen))) ?? Infinity,
      ),
    ),
  )
}

/** The halls that lead nowhere, but for the farthest: behind that is the boss. */
const emptyEndsOf = (places: readonly Place[]): number[] => {
  const away = awayOf(places)
  const farthest = Math.max(...away)
  return places.flatMap(({ template, exits }, room) =>
    template.kind === "hall" && exits.length === 1 && away[room] < farthest
      ? [room]
      : [],
  )
}

/**
 * The gaps that leave the farthest place to the boss, if as many rooms as this are
 * to come one behind the other there.
 */
const nearGapsOf = (
  places: readonly Place[],
  from: readonly number[],
  deep: number,
): Gap[] => {
  const distances = distancesIn(places)
  const farthest = Math.max(...awayOf(places))
  return gapsOf(places, from).filter(({ from: room, door }) => {
    const { screen } = places[room].template.plan.doors[door]
    const away = distances.get(keyOf(add(places[room], screen))) ?? Infinity
    return away + deep <= farthest
  })
}

/** Lays the rooms out on the map, or gives up if the boss has no far place. */
const layOut = (keeper: Keeper): Place[] | null => {
  const template = pick(
    keeper,
    templates.filter(({ kind }) => kind === "start"),
  )
  const places: Place[] = [{ template, column: 0, row: 0, exits: [] }]
  const placed = () => places.map((_, room) => room)

  let left = HALL_SCREENS
  while (left > 0) {
    const gaps = gapsOf(places, placed().slice(-GROWS_FROM)).filter((gap) =>
      isGoodGap(places, gap),
    )
    if (!addRoom(keeper, places, fitsIn(places, gaps, "hall", left))) {
      return null
    }
    left -= countOf(places[places.length - 1].template)
  }
  const halls = placed()
  const traps = TRAP_ROOMS + draw(keeper, 2)
  for (let i = 0; i < traps; i += 1) {
    const fits = fitsIn(
      places,
      nearGapsOf(places, halls.slice(1), 2),
      "trap",
    ).filter((fit) => !places.some(({ template }) => template === fit.template))
    if (fits.length === 0) return null
    // First which one, or the large ones, which fit in few places, were rare.
    const template = pick(keeper, [...new Set(fits.map((fit) => fit.template))])
    addRoom(
      keeper,
      places,
      fits.filter((fit) => fit.template === template),
    )
  }
  const trapRooms = placed().slice(halls.length)
  addShortcuts(keeper, places)
  for (let i = 0; i < TREASURES; i += 1) {
    const fitsAt = (from: readonly number[]) =>
      fitsIn(places, nearGapsOf(places, from, 1), "treasure")
    // The first is what one braves a trap room for, where it fits behind one. Others
    // go where there would be nothing, and no end is the first thing that one finds.
    const wanted = i === 0 ? [trapRooms] : []
    const fits =
      [...wanted, emptyEndsOf(places), halls.slice(1)]
        .map(fitsAt)
        .find(({ length }) => length > 0) ?? []
    if (!addRoom(keeper, places, fits)) return null
  }

  const distances = distancesIn(places)
  const farthest = Math.max(LEAST_WAY_TO_BOSS - 1, ...awayOf(places))
  const gaps = gapsOf(places, halls).filter(({ from, door }) => {
    const { screen } = places[from].template.plan.doors[door]
    return (distances.get(keyOf(add(places[from], screen))) ?? 0) >= farthest
  })
  const hasBoss = addRoom(keeper, places, fitsIn(places, gaps, "boss"))
  return hasBoss ? places : null
}

const tryCastle = (keeper: Keeper): Castle | null => {
  const places = layOut(keeper)
  if (!places) return null
  const away = awayOf(places)
  const castle: Castle = {
    rooms: places.map(({ template, column, row, exits }, room) => ({
      template: template.name,
      column,
      row,
      exits,
      away: away[room],
    })),
    start: 0,
    boss: places.length - 1,
  }
  return showsWayOn(castle) ? castle : null
}

export const buildCastle = (keeper: Keeper): Castle => {
  let castle = tryCastle(keeper)
  while (!castle) castle = tryCastle(keeper)
  return castle
}
