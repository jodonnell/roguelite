import { ALL_OPEN, type Almanac } from "./almanac"
import type { Before } from "./attractions"
import { hasRoom, parts } from "./parts"
import { draw, type Keeper, pick, shuffled } from "./random"
import { type RoomName, rooms } from "./rooms"
import { planOf } from "./rooms/plans"
import {
  type Door,
  isSameScreen,
  type Kind,
  type Plan,
  type Screen,
  screenAt,
  type Side,
  wayOf,
} from "./rooms/template"
import { rowsFor } from "./threshold"
import { hallsForWayHome, hasSideHallIf, showsWayOn, sideHalls } from "./waysOn"

/**
 * The halls of a part take up about this many screens, however large each is. It is as
 * few as leave room for the largest ones, as a run leads through several parts.
 */
const HALL_SCREENS = 8
/** The last may be larger by this, or only the smallest would ever be the last. */
const MOST_OVER = 1
/** Each hall is a fight, and there are at least so many, however large they are. */
export const LEAST_HALLS = 3
/** A larger hall counts as no more than this, or there would be few others. */
const MOST_COUNTED = 4
const TREASURES = 2
/** So many rooms with traps there are, or one more. None is in the only way on. */
const TRAP_ROOMS = 1
/** The boss is at least this many screens away. */
const LEAST_WAY_TO_BOSS = 4
/** Behind the hall of a lodger there is one storey more, of so many screens. */
const STOREY_SCREENS = 2
/** New halls grow from one of the last few, which makes a long castle. */
const GROWS_FROM = 4
/** So often a castle is tried with the same halls, before it gets others. */
const TRIES = 40
/** And so often with others, before it takes some that were there before. */
const ROUNDS = 12
/**
 * So many rounds it looks for one that is as it should be, and then for one that can be
 * played at all. In 17000 castles of all parts, none took more than 76.
 */
const MOST_ROUNDS = 120
/** How relaxed it is then: whatever has no place is left out. */
const ANY_WILL_DO = Infinity
/** It looks this much longer before a run gets one that it has had already. */
const LONGER = 3
/**
 * Where there is much beside the way, the way itself is short. So of those castles whose
 * lord is only this far off, in screens, one in so many is taken, and none if he is nearer.
 */
const SHORT = 5
const SHORT_ODDS = 3
/** Where whoever has to learn something first comes in. */
const FRONT_HALL: RoomName = "frontHall"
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
  /** The hall of a second lord on the way there, if one lodges here. */
  lodger: number | null
}>

const OPPOSITE: Record<Side, Side> = {
  left: "right",
  right: "left",
  top: "bottom",
  bottom: "top",
}

type Template = Readonly<{
  name: RoomName
  kind: Kind
  plan: Plan
  /** The family has never seen it. */
  isNew: boolean
}>
type Place = Omit<CastleRoom, "away" | "template"> & { template: Template }
type Gap = Readonly<{ from: number; door: number }>
/** A room that fits in a gap: which one, where, and by which door. */
type Fit = Readonly<{ gap: Gap; template: Template; at: Screen; by: number }>

const templates: readonly Omit<Template, "isNew">[] = (
  Object.keys(rooms) as RoomName[]
).map((name) => ({
  name,
  kind: rooms[name].kind,
  plan: planOf(name),
}))
const byName = (wanted: RoomName): Template => {
  const found = templates.find(({ name }) => name === wanted)
  if (!found) throw new Error(`There is no room ${wanted}`)
  return { ...found, isNew: false }
}
/** The rooms that this part of a castle may have by now. */
const openIn = ({ has, isNew }: Almanac, part: number): Template[] =>
  templates
    .filter(
      ({ name, kind }) =>
        hasRoom(part, name) &&
        has("room", name) &&
        (kind !== "trap" || has("custom", "traps")),
    )
    .map((one) => ({ ...one, isNew: isNew("room", one.name) }))

/** The halls of the lords from further up, or of any other where there is none. */
const lodgersFor = (part: number): Template[] => {
  const earlier = parts.slice(0, part)
  const others = parts.filter((_, i) => i !== part)
  const halls = (earlier.length > 0 ? earlier : others).map(({ boss }) => boss)
  return templates
    .filter(({ name }) => halls.includes(name))
    .map((one) => ({ ...one, isNew: false }))
}

const countOf = ({ plan }: Pick<Template, "plan">) =>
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
/** From the number of a place to those on its four sides. */
const BESIDE = [-1, 1, -MAP_WIDE, MAP_WIDE]

/** Which room each place on the map belongs to. */
const mapOf = (places: readonly Place[]) => {
  const map = new Map<number, number>()
  places.forEach((place, room) => {
    for (const screen of place.template.plan.screens) {
      map.set(keyOf(add(place, screen)), room)
    }
  })
  return map
}

const gapsOf = (places: readonly Place[], from: readonly number[]): Gap[] =>
  from.flatMap((room) => {
    const { template, exits } = places[room]
    return template.plan.doors.flatMap((_, door) =>
      exits.some((exit) => exit.door === door) ? [] : [{ from: room, door }],
    )
  })

const isAtSide = ({ side }: Door) => side === "left" || side === "right"

/**
 * An entrance has one way on, at a side of it, where nobody overlooks it. The room behind
 * the front hall in which a new hero tries itself out has more, but one comes into that
 * from the left.
 */
const isGoodGap = (places: readonly Place[], { from, door }: Gap) => {
  if (from > 0) return true
  const { kind, plan } = places[from].template
  const way = plan.doors[door]
  if (kind === "start") return isAtSide(way) && places.length === 1
  return isAtSide(way) ? way.side === "right" : places.length > 1
}

const fitsIn = (
  templates: readonly Template[],
  places: readonly Place[],
  gaps: readonly Gap[],
  mostScreens = Infinity,
  map: ReadonlyMap<number, number> = mapOf(places),
): Fit[] => {
  const small = templates.filter((one) => countOf(one) <= mostScreens)
  const fits: Fit[] = []
  // Plain loops over numbers, as most of the time that a castle takes goes by in here.
  for (const gap of gaps) {
    const { template: here } = places[gap.from]
    const door = here.plan.doors[gap.door]
    const to = behind(places[gap.from], door)
    if (map.has(keyOf(to))) continue
    for (const template of small) {
      const { doors, screens } = template.plan
      for (const [by, { side, screen }] of doors.entries()) {
        if (side !== OPPOSITE[door.side]) continue
        const column = to.column - screen.column
        const row = to.row - screen.row
        const key = keyOf({ column, row })
        const isTaken = screens.some((one) =>
          map.has(key + one.row * MAP_WIDE + one.column),
        )
        if (!isTaken) fits.push({ gap, template, at: { column, row }, by })
      }
    }
  }
  return fits
}

const link = (places: Place[], { from, door }: Gap, to: number, by: number) => {
  places[from].exits.push({ door, to, by })
  places[to].exits.push({ door: by, to: from, by: door })
}

/**
 * Puts a room in one of the gaps: one that is new, or else one that is there as
 * seldom as possible.
 */
const addRoom = (
  keeper: Keeper,
  places: Place[],
  all: readonly Fit[],
): boolean => {
  if (all.length === 0) return false
  const usesOf = ({ name }: Template) =>
    places.filter(({ template }) => template.name === name).length
  const fresh = all.filter(
    ({ template }) => template.isNew && usesOf(template) === 0,
  )
  const fits = fresh.length > 0 ? fresh : all
  const gap = pick(keeper, [...new Set(fits.map((fit) => fit.gap))])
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

/** The room on the other side of a door, and its door there. */
const meetingAt = (
  places: readonly Place[],
  map: ReadonlyMap<number, number>,
  gap: Gap,
) => {
  const door = places[gap.from].template.plan.doors[gap.door]
  const to = behind(places[gap.from], door)
  const room = map.get(keyOf(to))
  if (room === undefined) return null
  const by = places[room].template.plan.doors.findIndex(
    (other) =>
      other.side === OPPOSITE[door.side] &&
      isSameScreen(add(places[room], other.screen), to),
  )
  return by < 0 ? null : { room, by }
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
    const met = meetingAt(places, map, gap)
    // Each pair is met from both sides, and only one of them counts.
    if (!met || door.side === "left" || door.side === "top") continue
    if (gap.from === 0 || met.room === 0) continue
    if (draw(keeper, SHORTCUT_ODDS) === 0) link(places, gap, met.room, met.by)
  }
}

/** How far each place on the map is from the start, by the ways there are. */
const distancesIn = (places: readonly Place[]): Map<number, number> => {
  const map = mapOf(places)
  const [start] = places
  const here = start.template.plan.marks.find(({ mark }) => mark === "@")
  const first = here ? screenAt(here.x, here.y - 1) : { column: 0, row: 0 }
  /** Where each way out leads from its place on the map. */
  const ways = new Map<number, number[]>()
  for (const place of places) {
    for (const { door } of place.exits) {
      const way = place.template.plan.doors[door]
      const at = keyOf(add(place, way.screen))
      const to = keyOf(behind(place, way))
      ways.set(at, [...(ways.get(at) ?? []), to])
    }
  }
  const found = new Map([[keyOf(add(start, first)), 0]])
  for (const [key, far] of found) {
    const room = map.get(key)
    if (room === undefined) continue
    const inside = BESIDE.map((by) => key + by).filter(
      (next) => map.get(next) === room,
    )
    for (const next of [...inside, ...(ways.get(key) ?? [])]) {
      if (!found.has(next)) found.set(next, far + 1)
    }
  }
  return found
}

/** How far each room is from the start, to where one first comes into it. */
const awayOf = (
  places: readonly Place[],
  distances = distancesIn(places),
): number[] =>
  places.map((place) =>
    Math.min(
      ...place.template.plan.screens.map(
        (screen) => distances.get(keyOf(add(place, screen))) ?? Infinity,
      ),
    ),
  )

/** Links all doors that meet, and none else. */
const linkAll = (places: Place[]) => {
  const map = mapOf(places)
  for (const gap of gapsOf(
    places,
    places.map((_, room) => room),
  )) {
    const { template } = places[gap.from]
    const { side } = template.plan.doors[gap.door]
    if (side === "left" || side === "top") continue
    const met = meetingAt(places, map, gap)
    if (met) link(places, gap, met.room, met.by)
  }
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
  const farthest = Math.max(...awayOf(places, distances))
  return gapsOf(places, from).filter(({ from: room, door }) => {
    const { screen } = places[room].template.plan.doors[door]
    const away = distances.get(keyOf(add(places[room], screen))) ?? Infinity
    return away + deep <= farthest
  })
}

/**
 * The halls that a castle draws, or one part of a longer way, in the order in which it
 * would have them: those that are new to the family first. It is asked once for each.
 * `relaxed` is how often it was asked in vain: at first it leaves out all that was there
 * before, then only what this run has had, with what the last had at the end, and at
 * last nothing, with what this run has had at the end. By then the others come in any
 * order, or the same few would be in front each time.
 */
const drawHalls = <Hall extends Pick<Template, "name" | "isNew">>(
  keeper: Keeper,
  all: readonly Hall[],
  { seen = [], lately = [] }: Before<RoomName>,
  relaxed = 0,
): readonly Hall[] => {
  const out = [[...seen, ...lately], seen][relaxed] ?? []
  const halls = shuffled(keeper, all).filter(({ name }) => !out.includes(name))
  const isOld = ({ name }: Hall) => lately.includes(name)
  const wasSeen = ({ name }: Hall) => seen.includes(name)
  return halls.sort(
    (a, b) =>
      Number(wasSeen(a)) - Number(wasSeen(b)) ||
      (relaxed > 1
        ? 0
        : Number(b.isNew) - Number(a.isNew) ||
          Number(isOld(a)) - Number(isOld(b))),
  )
}

/** How far a castle that was looked for so often may be from what is wanted. */
const relaxedIn = (round: number, { seen = [] }: Before<RoomName>): number => {
  const all = Math.floor(round / ROUNDS)
  if (all < 2 || seen.length === 0) return all
  return Math.max(1, all - LONGER)
}

/** Whether there is room for the great door of a lord at this way out. */
const isDoorForLord = (
  { kind, plan }: Omit<Template, "isNew">,
  door: number,
): boolean => kind === "hall" && rowsFor(plan.grid, plan.doors[door]) > 0
const isForLord = (places: readonly Place[], { from, door }: Gap): boolean =>
  isDoorForLord(places[from].template, door)
/** By their names, as this is asked very often. */
const roomy = new Set(
  templates
    .filter((one) => one.plan.doors.some((_, door) => isDoorForLord(one, door)))
    .map(({ name }) => name),
)
const hasRoomForLord = ({ name }: Template): boolean => roomy.has(name)

/**
 * Adds halls to those from this one on, or tells that there is no place for them. The
 * first of the queue that has a place anywhere goes there. Those that had none stay in
 * front, so that large and odd rooms, which fit in few places, are met as often as the
 * others.
 */
const addHalls = (
  keeper: Keeper,
  queue: Template[],
  places: Place[],
  first: number,
  screens: number,
): boolean => {
  let left = screens
  while (left > 0 || places.length <= LEAST_HALLS) {
    const from = places
      .map((_, room) => room)
      .slice(first)
      .slice(-GROWS_FROM)
    // Each hall of the queue is tried, so what is the same for all is found out once.
    const map = mapOf(places)
    const gaps = gapsOf(places, from).filter((gap) => isGoodGap(places, gap))
    // The start is one of the places. Each hall to come needs a screen at least.
    const toCome = Math.max(0, LEAST_HALLS - places.length)
    const most = Math.max(1, left - toCome) + MOST_OVER
    const fitsOf = (one: Template) => fitsIn([one], places, gaps, most, map)
    const isLast = (one: Template) =>
      left <= countOf(one) && places.length >= LEAST_HALLS
    // A lord comes after them, so one of them has room for a great door. The only one
    // left that has is kept until then.
    const hasPlace = gapsOf(
      places,
      places.map((_, room) => room).slice(first + 1),
    ).some((gap) => isForLord(places, gap))
    const isOnly = queue.filter(hasRoomForLord).length === 1
    const next = queue.findIndex(
      (one) =>
        (isLast(one)
          ? hasRoomForLord(one) || hasPlace
          : !isOnly || !hasRoomForLord(one)) && fitsOf(one).length > 0,
    )
    if (next < 0) return false
    const [hall] = queue.splice(next, 1)
    addRoom(keeper, places, fitsOf(hall))
    left -= countOf(hall)
  }
  return true
}

/** Where a lord can be: as far away from the start as there is a place in these rooms. */
const gapsForLord = (places: readonly Place[], halls: readonly number[]) => {
  const distances = distancesIn(places)
  const farthest = Math.max(LEAST_WAY_TO_BOSS - 1, ...awayOf(places, distances))
  return gapsOf(places, halls)
    .filter((gap) => isForLord(places, gap))
    .map((gap) => {
      const { screen } = places[gap.from].template.plan.doors[gap.door]
      const at = add(places[gap.from], screen)
      return { gap, far: distances.get(keyOf(at)) ?? 0 }
    })
    .filter(({ far }) => far >= farthest)
}

/** Puts a lord as far away from the start as he can be. */
const addLord = (
  keeper: Keeper,
  all: readonly Template[],
  places: Place[],
  halls: readonly number[],
): boolean => {
  const gaps = gapsForLord(places, halls).map(({ gap }) => gap)
  return addRoom(keeper, places, fitsIn(all, places, gaps))
}

type Wishes = Readonly<{
  hasLodger?: boolean
  /** The part of the castle that this is. */
  part?: number
  /** The hall of the lord at its end, if it isn't that of the first of this part. */
  lord?: RoomName
  /** Whether it has rooms with traps. Without a word, it has them. */
  hasTraps?: boolean
  /** The halls that aren't wanted again at once. */
  halls?: Before<RoomName>
  /** The hero is a new one, and begins where it can try itself out. */
  isTrial?: boolean
}>
type LaidOut = Readonly<{ places: Place[]; lodger: number | null }>

/** Lays the rooms out on the map, or gives up if the boss has no far place. */
const layOut = (
  keeper: Keeper,
  templates: readonly Template[],
  queued: readonly Template[],
  { hasLodger, isTrial, part = 0 }: Wishes,
  relaxed: number,
): LaidOut | null => {
  const of = (kind: Kind) => templates.filter((one) => one.kind === kind)
  const template = pick(keeper, of(isTrial ? "trial" : "start"))
  const places: Place[] = [{ template, column: 0, row: 0, exits: [] }]
  const queue = [...queued]
  if (!addHalls(keeper, queue, places, 0, HALL_SCREENS)) return null
  const placed = () => places.map((_, room) => room)
  const halls = placed()
  const all = of("trap")
  const traps = all.length > 0 ? TRAP_ROOMS + draw(keeper, 2) : 0
  for (let i = 0; i < traps; i += 1) {
    const fits = fitsIn(
      all,
      places,
      nearGapsOf(places, halls.slice(1), 2),
    ).filter((fit) => !places.some(({ template }) => template === fit.template))
    if (fits.length === 0) {
      if (relaxed === ANY_WILL_DO) break
      return null
    }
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
  // What is still to come takes places away, and adds none. So most of the castles that
  // are of no use are known by now, and most of the time is saved.
  if (!hasLodger) {
    const isLong = (far: number) => relaxed > 1 || far + 1 >= SHORT
    const ends = gapsForLord(places, halls).filter(({ far }) => isLong(far))
    if (ends.length === 0) return null
    const sofar = finish(places)
    const isGood = ({ gap }: (typeof ends)[number]) =>
      relaxed > 2 || hasSideHallIf(sofar, gap.from)
    if (!ends.some(isGood)) return null
  }

  let lodger: number | null = null
  if (hasLodger) {
    if (!addLord(keeper, lodgersFor(part), places, halls)) return null
    lodger = places.length - 1
    // No way leads round it, as doors that only meet stay shut now.
    if (!addHalls(keeper, queue, places, lodger, STOREY_SCREENS)) return null
    for (let room = lodger + 1; room < places.length; room += 1) {
      halls.push(room)
    }
  }
  for (let i = 0; i < TREASURES; i += 1) {
    // None is there twice, unless there is no other.
    const others = of("treasure").filter(
      ({ name }) => !places.some(({ template }) => template.name === name),
    )
    const choice = others.length > 0 ? others : of("treasure")
    const fitsAt = (from: readonly number[]) =>
      fitsIn(choice, places, nearGapsOf(places, from, 1))
    // The first is what one braves a trap room for, where it fits behind one. Others
    // go where there would be nothing, and no end is the first thing that one finds.
    const wanted = i === 0 ? [trapRooms] : []
    const fits =
      [...wanted, emptyEndsOf(places), halls.slice(1)]
        .map(fitsAt)
        .find(({ length }) => length > 0) ?? []
    const isThere = addRoom(keeper, places, fits)
    if (!isThere && relaxed !== ANY_WILL_DO) return null
  }
  // The last lord is behind the lodger, however large the halls before are.
  const last = halls.filter((room) => lodger === null || room > lodger)
  const hasBoss = addLord(keeper, of("boss"), places, last)
  return hasBoss ? { places, lodger } : null
}

/**
 * A castle of these places, the boss last. The start is the first, unless there is a front
 * hall before that: see `addFrontHall`.
 */
const finish = (
  places: readonly Place[],
  boss = places.length - 1,
  lodger: number | null = null,
  start = 0,
): Castle => {
  const away = awayOf(places)
  // All is as far away as it would be without one.
  away[start] = 0
  return {
    rooms: places.map(({ template, column, row, exits }, room) => ({
      template: template.name,
      column,
      row,
      exits,
      away: away[room],
    })),
    start,
    boss,
    lodger,
  }
}

/** The rooms of a castle as they were laid out. */
const placesOf = (castle: Castle): Place[] =>
  castle.rooms.map(({ template, column, row, exits }) => ({
    template: byName(template),
    column,
    row,
    exits: [...exits],
  }))

/**
 * Puts the front hall before the first room, for a castle that begins with something to
 * learn. It is the last in the list, so that the others keep their numbers. Without a
 * place for it, there is no such castle.
 */
export const addFrontHall = (castle: Castle): Castle | null => {
  const places = placesOf(castle)
  const gaps = gapsOf(places, [castle.start]).filter(
    ({ door }) =>
      places[castle.start].template.plan.doors[door].side === "left",
  )
  const [fit] = fitsIn([byName(FRONT_HALL)], places, gaps)
  if (!fit) return null
  const { gap, template, at, by } = fit
  const start = places.push({ template, ...at, exits: [] }) - 1
  link(places, gap, start, by)
  return finish(places, castle.boss, castle.lodger, start)
}

export type Spot = Readonly<{ template: RoomName; column: number; row: number }>

/** A castle that is always the same. All doors that meet are open. */
export const arrange = (spots: readonly Spot[]): Castle => {
  const places = spots.map(({ template, column, row }): Place => ({
    template: byName(template),
    column,
    row,
    exits: [],
  }))
  linkAll(places)
  return finish(places)
}

/**
 * Whether there is a hall aside of the way to the lord, for the way home. Young families
 * have few halls, and some of those never leave one: so after a while any will do, then
 * one on the way, and at last none, as there has to be a castle.
 */
const hasSideHall = (keeper: Keeper, castle: Castle, relaxed: number) => {
  if (relaxed > 2) return relaxed > 4 || hallsForWayHome(castle).length > 0
  const [first] = sideHalls(castle)
  if (first === undefined) return false
  if (relaxed > 1) return true
  const { away } = castle.rooms[castle.boss]
  if (away < SHORT) return false
  return away > SHORT || draw(keeper, SHORT_ODDS) === 0
}

const tryCastle = (
  keeper: Keeper,
  open: readonly Template[],
  queue: readonly Template[],
  wishes: Wishes,
  relaxed: number,
): Castle | null => {
  const laidOut = layOut(keeper, open, queue, wishes, relaxed)
  const castle = laidOut && finish(laidOut.places, undefined, laidOut.lodger)
  const isGood =
    castle &&
    (relaxed === ANY_WILL_DO ||
      (showsWayOn(castle) && hasSideHall(keeper, castle, relaxed)))
  if (!isGood) return null
  return wishes.isTrial ? addFrontHall(castle) : castle
}

/**
 * A castle that can be played, for when none is as it should be: with halls that are there
 * twice, then with those that the family hasn't met, then with those of other parts, and
 * at last without a lodger.
 */
const buildAny = (
  keeper: Keeper,
  open: readonly Template[],
  wishes: Wishes,
): Castle => {
  const { part = 0 } = wishes
  const others = templates
    .filter(({ name }) => open.every((one) => one.name !== name))
    .map((one) => ({ ...one, isNew: false }))
  const isHere = ({ name }: Template) => hasRoom(part, name)
  const starts = others.filter(
    (one) => isHere(one) && (one.kind === "start" || one.kind === "trial"),
  )
  const halls = others.filter(({ kind }) => kind === "hall")
  const choices = [[], halls.filter(isHere), halls].map((more) => [
    ...open,
    ...starts,
    ...more,
  ])
  for (const asked of [wishes, { ...wishes, hasLodger: false }]) {
    for (const choice of choices) {
      const all = choice.filter(({ kind }) => kind === "hall")
      for (let i = 0; i < TRIES; i += 1) {
        const drawn = drawHalls(keeper, all, {}, ANY_WILL_DO)
        const queue = [...drawn, ...drawn]
        const castle = tryCastle(keeper, choice, queue, asked, ANY_WILL_DO)
        if (castle) return castle
      }
    }
  }
  throw new Error(`No castle fits in part ${part}`)
}

const buildAnew = (
  keeper: Keeper,
  all: readonly Template[],
  wishes: Wishes,
): Castle => {
  const { hasTraps = true, part = 0 } = wishes
  const { lord = parts[part].boss } = wishes
  const open = all.filter(
    ({ kind, name }) =>
      (hasTraps || kind !== "trap") && (kind !== "boss" || name === lord),
  )
  const halls = open.filter(({ kind }) => kind === "hall")
  for (let round = 0; round < MOST_ROUNDS; round += 1) {
    const relaxed = relaxedIn(round, wishes.halls ?? {})
    const drawn = drawHalls(keeper, halls, wishes.halls ?? {}, relaxed)
    // Only if nothing else helps is one there twice.
    const queue = relaxed > 2 ? [...drawn, ...drawn] : drawn
    // If they were drawn anew for each try, those that fit best would win again.
    for (let i = 0; i < TRIES; i += 1) {
      const castle = tryCastle(keeper, open, queue, wishes, relaxed)
      if (castle) return castle
    }
  }
  return buildAny(keeper, open, wishes)
}

/** Secret ways are added to the exits of a castle while it is played. */
const copyOf = (castle: Castle): Castle => ({
  ...castle,
  rooms: castle.rooms.map((room) => ({ ...room, exits: [...room.exits] })),
})

/** The last few castles, each by what it was built from, with the numbers after it. */
const kept = new Map<string, Readonly<{ castle: Castle; random: number }>>()
const MOST_KEPT = 4

/**
 * Each page between two runs looks ahead at the next castle, and then somebody goes into
 * it. Those who show something there begin in a castle too. All of these are the same
 * each time, and may take long, so the last few are kept.
 */
export const buildCastle = (
  keeper: Keeper,
  almanac: Almanac = ALL_OPEN,
  wishes: Wishes = {},
): Castle => {
  const open = openIn(almanac, wishes.part ?? 0)
  const names = open.map(({ name, isNew }) => [name, isNew])
  const from = JSON.stringify([keeper.random, names, wishes])
  const known = kept.get(from)
  const castle = known?.castle ?? buildAnew(keeper, open, wishes)
  if (known) keeper.random = known.random
  // The one that was asked for last is the last to go.
  kept.delete(from)
  kept.set(from, { castle, random: keeper.random })
  for (const old of [...kept.keys()].slice(0, -MOST_KEPT)) kept.delete(old)
  return copyOf(castle)
}

/**
 * Puts one more room beside one of the halls, or behind a treasure or a trap if none
 * has a place left. It is the last of all, so that the others keep their numbers. If it
 * fits nowhere, the castle stays as it is.
 */
export const addNook = (
  keeper: Keeper,
  castle: Castle,
  name: RoomName,
): Castle => {
  const choice = [byName(name)]
  const places = placesOf(castle)
  const distances = distancesIn(places)
  // Nobody has to go farther for it than to the boss.
  const most = castle.rooms[castle.boss].away - 1
  const fitsBeside = (kind: Kind) => {
    const from = places.flatMap(({ template }, room) =>
      template.kind === kind ? [room] : [],
    )
    const gaps = gapsOf(places, from).filter(({ from: room, door }) => {
      const { screen } = places[room].template.plan.doors[door]
      const far = distances.get(keyOf(add(places[room], screen))) ?? Infinity
      return far < most
    })
    return fitsIn(choice, places, gaps)
  }
  const fits =
    (["hall", "treasure", "trap"] as const)
      .map(fitsBeside)
      .find(({ length }) => length > 0) ?? []
  return addRoom(keeper, places, fits)
    ? finish(places, castle.boss, castle.lodger, castle.start)
    : castle
}
