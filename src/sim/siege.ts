import type { Almanac } from "./almanac"
import type { Attraction } from "./attractions"
import { type Box, boxOf, holdStill, overlaps } from "./body"
import { champions } from "./champions"
import { crowned, isFree } from "./champions/court"
import { expectLess, expectMore } from "./clearing"
import { byBoldness } from "./climb"
import { colorRoom } from "./color"
import { giveFirst } from "./finds/offers"
import type { FoeName } from "./foes"
import type { Foe } from "./foes/foe"
import { holdersOf, isHere } from "./hunter/hunter"
import { CELL, type Cell, cellAt, type Grid, isSlope } from "./grid"
import { PROPS } from "./props"
import { joinSwarm } from "./swarms"
import { isGoingIn } from "./lordDoors"
import { LAST_PART } from "./parts"
import { type Keeper, pick } from "./random"
import { nextIdIn } from "./room"
import { type RoomName, rooms } from "./rooms"
import { type Plan } from "./rooms/template"
import { isInFullSight } from "./sight"
import type { Room, Run } from "./state"
import { createFoe, fitsAt, kindOf } from "./stepFoes"
import { isOnThreshold } from "./threshold"

/*
 * A room that shuts its gates behind the hero, and opens them when two or three
 * waves of foes have fallen. Then there is a hoard. It is one of the halls that
 * there are, and holds nobody who doesn't walk in.
 *
 * On the way to each lord there are guards too: halls that shut in the same way, and
 * that nobody gets around, or one could run all the way past everybody. That is a fight
 * and no more, so it has no hoard.
 *
 * In most large halls a second group comes in the same way, near the hero, once the
 * first has fallen. That has no gates, and no hoard.
 */

/** A gate, and what was in its cells before it came down. */
type Bar = Readonly<{ column: number; row: number; was: Cell }>

export type Siege = {
  state: "open" | "shut" | "won"
  /** The doorways that have a gate. For a second group there are none. */
  gates: readonly Box[]
  /** All doorways of the room, also those that are walled up. */
  doors: readonly Box[]
  /** How many waves there are, with the foes that are there at first and who follows. */
  count: number
  /** Those that are still to come. */
  waves: FoeName[][]
  /** Whether a champion leads the last of them. */
  hasLord: boolean
  /** It is there to be got through, and leaves no hoard. */
  isGuard?: boolean
  /** The first foes, near whose homes the others arrive. */
  homes: readonly Foe[]
  /** Those that are about to arrive. Their places are shown. */
  coming: Foe[]
  /** For how long there has been peace, or a wave has been about to come. */
  steps: number
  bars: Bar[]
}

const LEAST_AWAY = 2
const LEAST_FOES = 2
const SECOND_LEAST_SCREENS = 2
/** So many come, as in a wave, and one more to a hall that is larger. */
const SECOND = [3, 6] as const
/** In the first part, no second group is larger than this for heir 2, and one more for every third heir. */
const SECOND_AT_FIRST = 2
/** From here on there are three waves, and a champion comes with the last. */
const FAR = 0.5
/** So many come in a wave, where they are kind and where they are bold. */
const WAVE = [4, 6] as const
/** The hero is this far away from all doors when the gates come down. */
const CLEAR = CELL
/**
 * From the second part on, the next ones come while so many of those before still stand.
 * In the first part, one has felled all of them by then.
 */
const STILL_STANDING = 2
const PEACE_STEPS = 40
/** Without gates it is shorter, or the hero would be off. */
const SECOND_PEACE_STEPS = 12
export const COMING_STEPS = 64
/** Those that have just arrived look about before they do anything. */
const DAZED_STEPS = 26
/** They arrive no nearer to the hero than this. */
const NOT_NEAR = 4 * CELL
/** A second group rather comes nearer than out of sight. */
const SECOND_NOT_NEAR = 2.5 * CELL
const CLEAR_OF_DOORS = 2 * CELL
/** A second group comes no farther from the hero than this, if there is a place. */
const NEAR = 10 * CELL
const APART = 1.5 * CELL
/** Between the sides of two who arrive there is this much room, so that one can count them. */
const ELBOW_ROOM = CELL / 2
/** So high over a floor is what flies. */
const FLIES_AT = 2 * CELL
const HOARD_FROM = 3 * CELL
const FROM_OTHERS = 2.5 * CELL

const WAYS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const

const doorsOf = ({ doors }: Plan) => doors.map(({ box }) => box)

/** Who may come in the waves: all that go with those that are there. */
const guestsOf = ({ foes }: Room, { has }: Almanac): FoeName[] => {
  const kinds = foes.map(({ kind }) => kind)
  const all = [
    ...kinds,
    ...kinds.flatMap((kind) => kindOf(kind).goesWith ?? []),
  ]
  // What hangs from a place of its own doesn't come anywhere else.
  return [...new Set(all)].filter(
    (kind) => kindOf(kind).goesWith && kind !== "moonbob" && has("foe", kind),
  )
}

type Place = Readonly<{ x: number; y: number }>
type InCastle = Pick<Run["castle"]["rooms"][number], "exits">

const prepare = (
  room: Room,
  plan: Plan,
  more: Pick<Siege, "gates" | "waves"> &
    Partial<Pick<Siege, "hasLord" | "isGuard">>,
) => {
  room.siege = {
    hasLord: false,
    ...more,
    state: "open",
    doors: doorsOf(plan),
    count: more.waves.length + 1,
    homes: room.foes.map((foe) => ({ ...foe })),
    coming: [],
    steps: 0,
    bars: [],
  }
  room.lostFoes += more.waves.flat().length
}

/** One of them, and one that goes with it: a wave is somebody, and not a bit of each. */
const pairOf = (keeper: Keeper, guests: readonly FoeName[]): FoeName[] => {
  const first = pick(keeper, guests)
  const { goesWith = [], bestWith = [] } = kindOf(first)
  const isMate = (name: FoeName) => name !== first && goesWith.includes(name)
  const mates = guests.filter(isMate)
  const best = mates.filter((name) => bestWith.includes(name))
  const [from] = [best, mates].filter(({ length }) => length > 0)
  return from ? [first, pick(keeper, from)] : [first]
}

const drawGuests = (
  keeper: Keeper,
  room: Room,
  count: number,
  almanac: Almanac,
  part: number,
) => {
  const all = guestsOf(room, almanac)
  const guests = part === 0 ? all : pairOf(keeper, all)
  const drawn: FoeName[] = []
  const isOpen = (kind: FoeName) =>
    drawn.filter((one) => one === kind).length <
    (kindOf(kind).enough ?? Infinity)
  while (drawn.length < count) {
    const open = [guests, all].find((some) => some.some(isOpen))
    if (!open) break
    drawn.push(pick(keeper, open.filter(isOpen)))
  }
  return drawn.flatMap((kind) => {
    const { strikesTogether, swarm = 1 } = kindOf(kind)
    return Array.from({ length: strikesTogether ? swarm : 1 }, () => kind)
  })
}

const gatesOf = (plan: Plan, exits: InCastle["exits"]) =>
  exits.map(({ door }) => plan.doors[door].box)

/** Lets a room that is this far away have waves. */
const besiege = (
  keeper: Keeper,
  room: Room,
  plan: Plan,
  { exits }: InCastle,
  almanac: Almanac,
  holds: readonly Attraction[],
  part: number,
) => {
  const isFar = room.boldness >= FAR
  const isLed = isFar && holds.includes("champions")
  const many = Math.round(byBoldness(room.boldness, ...WAVE))
  const waves = Array.from({ length: isFar ? 2 : 1 }, (_, i) =>
    // The last of three has a champion instead.
    drawGuests(keeper, room, isLed && i > 0 ? many - 1 : many, almanac, part),
  )
  // The first of them wears the crown, and not every kind has one.
  const orderOf = (kind: FoeName) => (champions[kind] ? 0 : 1)
  if (isLed)
    waves.push(waves.pop()!.toSorted((a, b) => orderOf(a) - orderOf(b)))
  prepare(room, plan, { gates: gatesOf(plan, exits), waves, hasLord: isLed })
}

const secondOf = ({ boldness, screens }: Room, most: number) =>
  Math.min(
    most,
    Math.round(byBoldness(boldness, ...SECOND)) +
      (screens.length > SECOND_LEAST_SCREENS ? 1 : 0),
  )

const hasLord = ({ foes }: Room) => foes.some(({ reign }) => reign)

/** Whether waves can come to a room: some of its foes stand on a floor. */
const isFit = ({ foes }: Room) =>
  foes.length >= LEAST_FOES &&
  foes.some(({ kind }) => !kindOf(kind).flies && kindOf(kind).goesWith)

/**
 * No more halls of a part shut than these, with the one that has a hoard. But in the last
 * part all do that nobody gets around: there, one can't run past anybody.
 */
const MOST_SHUT = 2

/** The halls that nobody gets around on the way to the lord, the last of them first. */
const onlyWays = (
  { rooms: places, start, boss }: Run["castle"],
  least: number,
) =>
  places
    .flatMap(({ away }, room) => {
      if (room === start || room === boss || away < least) return []
      const seen = new Set([start])
      for (const at of seen) {
        for (const { to } of places[at].exits) if (to !== room) seen.add(to)
      }
      return seen.has(boss) ? [] : [{ room, away }]
    })
    .toSorted((a, b) => b.away - a.away)
    .map(({ room }) => room)

/**
 * Gives one hall of each part waves and gates, if it holds that, and the other large ones
 * a second group. A room of the kind "trap" never has any: behind shut gates, its traps might
 * leave no answer.
 */
export const sendMore = (
  keeper: Keeper,
  castle: Run["castle"],
  built: readonly Room[],
  plans: readonly Plan[],
  almanac: Almanac,
  holds: readonly Attraction[],
  { part, gone }: Readonly<{ part: number; gone: number }>,
  /** Halls in which no second group comes. */
  inOneGo: readonly RoomName[] = [],
) => {
  const { rooms: places } = castle
  const most = part === 0 ? SECOND_AT_FIRST + Math.floor(gone / 3) : Infinity
  // Where there is a champion, it is the end of the fight.
  const halls = built.flatMap((room, i) =>
    rooms[places[i].template].kind === "hall" && !hasLord(room) && isFit(room)
      ? i
      : [],
  )
  const far = halls.filter((i) => places[i].away >= LEAST_AWAY)
  if (holds.includes("siege") && far.length > 0) {
    const chosen = pick(keeper, far)
    const place = places[chosen]
    besiege(keeper, built[chosen], plans[chosen], place, almanac, holds, part)
  }
  // The halls nearest to the lord have guards first.
  const shutting = built.filter(({ siege }) => siege?.gates.length).length
  // In the first part the first halls are gentle.
  const guarded = onlyWays(castle, part === 0 ? LEAST_AWAY : 1)
    .filter((i) => !built[i].siege?.gates.length)
    .filter((i) => rooms[places[i].template].kind === "hall" && isFit(built[i]))
  const usual = Math.max(0, MOST_SHUT - shutting)
  const shutHere = part === LAST_PART ? guarded : guarded.slice(0, usual)
  for (const [n, i] of shutHere.entries()) {
    const room = built[i]
    const count = secondOf(room, most)
    // Those beyond that have as many to fight as if they had no gates.
    const isSmall = room.screens.length < SECOND_LEAST_SCREENS
    const isAsEver = n >= usual && isSmall
    // A champion is the end of the fight here too.
    const isOneGo = inOneGo.includes(places[i].template)
    const waves =
      hasLord(room) || isOneGo || isAsEver
        ? []
        : [drawGuests(keeper, room, count, almanac, part)]
    const gates = gatesOf(plans[i], places[i].exits)
    prepare(room, plans[i], { gates, waves, isGuard: true })
  }
  for (const i of halls) {
    const room = built[i]
    // In the first rooms one learns, and nobody comes along later.
    const isKind = room.boldness === 0
    const isSmall = room.screens.length < SECOND_LEAST_SCREENS
    if (room.siege || isKind || isSmall) continue
    const count = secondOf(room, most)
    const second = drawGuests(keeper, room, count, almanac, part)
    prepare(room, plans[i], { gates: [], waves: [second] })
  }
}

/** With fewer than these still standing, nobody has run past them. */
const LEFT_LEAST = 3
/** No more than so many come after the hero. */
const FOLLOW_MOST = 5

/**
 * Whoever was run past comes along: they are one more wave at the next hall that
 * shuts. So one can't get to a lord by running alone. Nobody does that to the first heir.
 */
const follow = (run: Run, room: Room, siege: Siege) => {
  if (run.gone === 0) return
  const { rooms: places, boss, lodger } = run.castle
  const left = run.rooms
    .map((one, i) => ({ one, i }))
    .filter(
      ({ one, i }) =>
        one !== room && one.isVisited && i !== boss && i !== lodger,
    )
    // Those who were passed last are here first.
    .toSorted((a, b) => places[b.i].away - places[a.i].away)
    .flatMap(({ one }) => holdersOf(one))
    .filter(
      ({ kind, isCopy }) =>
        !isCopy && kindOf(kind).goesWith && kind !== "moonbob",
    )
  if (left.length < LEFT_LEAST) return
  const wave = left.slice(0, FOLLOW_MOST).map(({ kind }) => kind)
  siege.waves.unshift(wave)
  siege.count += 1
  room.lostFoes += wave.length
  expectMore(room, wave)
  run.events.push({ type: "followed", x: run.hero.x, y: run.hero.y })
}

const isClearOfDoors = ({ hero }: Run, { gates }: Siege) => {
  const { left, right, top, bottom } = boxOf(hero)
  const about = {
    left: left - CLEAR,
    right: right + CLEAR,
    top: top - CLEAR / 2,
    // Who comes up through a hatch stands on the platforms right over it.
    bottom: bottom + 2 * CLEAR,
  }
  return !gates.some((gate) => overlaps(about, gate))
}

/**
 * Puts whoever is in a shut gate back into the room. A foe may be there as it comes down,
 * and a hero gets there again by a door of its own that it has put down in the doorway.
 */
const clearGates = ({ hero }: Run, { doors, foes }: Room, { gates }: Siege) => {
  for (const body of [hero, ...foes]) {
    const gate = gates.find((one) => overlaps(boxOf(body), one))
    const door =
      gate &&
      doors.find(({ box }) => box.left === gate.left && box.top === gate.top)
    if (!door) continue
    const { side, box } = door
    const half = body.width / 2
    if (side === "left") body.x = box.right + half
    if (side === "right") body.x = box.left - half
    if (side === "top") body.y = box.bottom + body.height
    if (side === "bottom") body.y = box.top
    holdStill(body)
  }
}

const shut = (run: Run, { grid, loot }: Room, siege: Siege) => {
  siege.state = "shut"
  siege.steps = 0
  // The great door of a lord is shut anyway.
  siege.gates = siege.gates.filter(
    ({ left, bottom }) =>
      cellAt(grid, left / CELL, bottom / CELL - 1) !== "solid",
  )
  for (const { left, right, top, bottom } of siege.gates) {
    for (let row = top / CELL; row < bottom / CELL; row += 1) {
      for (let column = left / CELL; column < right / CELL; column += 1) {
        siege.bars.push({ column, row, was: grid[row][column] })
        grid[row][column] = "solid"
      }
    }
  }
  // What lies in a doorway would be in the wall, so it comes to the hero.
  for (const one of loot) {
    if (siege.gates.some((gate) => overlaps(boxOf(one), gate))) {
      one.isTaken = true
    }
  }
  run.events.push({ type: "gatesShut", x: run.hero.x, y: run.hero.y })
}

/** The column and the row of a cell. */
type Cells = readonly [number, number]

const cellOf = ({ x, y }: Place): Cells => [
  Math.floor(x / CELL),
  Math.floor((y - 1) / CELL),
]

const isHeld = (grid: Grid, column: number, row: number) => {
  const under = cellAt(grid, column, row + 1)
  return under === "solid" || under === "platform"
}

/** All that can be reached through the air from where the first foes were. */
const airOf = (grid: Grid, homes: readonly Place[]) => {
  const keyOf = (column: number, row: number) => row * grid[0].length + column
  const open = homes.map(cellOf)
  const seen = new Set(open.map(([column, row]) => keyOf(column, row)))
  for (const [column, row] of open) {
    for (const [right, down] of WAYS) {
      const [x, y] = [column + right, row + down]
      const cell = grid[y]?.[x]
      if (!cell || cell === "solid" || seen.has(keyOf(x, y))) continue
      seen.add(keyOf(x, y))
      open.push([x, y])
    }
  }
  return open
}

/** So far a hero gets with a basic jump, up and aside, in cells. */
const JUMPS_UP = 3
const JUMPS_ASIDE = 4

/** The floors among these cells to which one can jump from where the first foes were. */
const reachedIn = (
  grid: Grid,
  air: readonly Cells[],
  homes: readonly Place[],
): Set<Cells> => {
  // Nobody arrives on a slope, but it is a way to other floors.
  const floors = air.filter(
    ([column, row]) =>
      isHeld(grid, column, row) || isSlope(cellAt(grid, column, row + 1)),
  )
  const open = homes.flatMap((home) => {
    const [at, high] = cellOf(home)
    const under = floors.filter(([column, row]) => column === at && row >= high)
    return under.toSorted((a, b) => a[1] - b[1]).slice(0, 1)
  })
  const reached = new Set(open)
  for (const [column, row] of reached) {
    for (const floor of floors) {
      const isNear =
        Math.abs(floor[0] - column) <= JUMPS_ASIDE && row - floor[1] <= JUMPS_UP
      if (isNear) reached.add(floor)
    }
  }
  return reached
}

/** Every place on a floor where there is room for a foe, and for a hero to follow. */
export const floorsIn = (
  grid: Grid,
  doors: readonly Box[],
  homes: readonly Place[],
): Place[] => {
  const reached = [...reachedIn(grid, airOf(grid, homes), homes)]
  return reached.flatMap(([column, row]) => {
    const isRoomy = [-1, 0, 1].every((aside) =>
      [0, 1, 2].every(
        (up) => cellAt(grid, column + aside, row - up) === "empty",
      ),
    )
    if (!isRoomy || !isHeld(grid, column, row)) return []
    const place = { x: (column + 0.5) * CELL, y: (row + 1) * CELL }
    const isAtDoor = doors.some(
      ({ left, right, top, bottom }) =>
        place.x > left - CLEAR_OF_DOORS &&
        place.x < right + CLEAR_OF_DOORS &&
        place.y > top - CLEAR_OF_DOORS &&
        place.y < bottom + CLEAR_OF_DOORS,
    )
    return isAtDoor ? [] : [place]
  })
}

const between = (a: Place, b: Place) => Math.hypot(a.x - b.x, a.y - b.y)

const floorsOf = (room: Room, { doors, homes }: Siege) => {
  // What flies may be over a ledge that nobody gets up to.
  const standing = homes.filter(({ kind }) => !kindOf(kind).flies)
  const first = standing.length > 0 ? standing : homes
  return floorsIn(
    room.grid,
    doors,
    first.map(({ homeX: x, homeY: y }) => ({ x, y })),
  ).filter((place) => !isOnThreshold(room, place))
}

/** On a floor of so many cells there is room enough to walk. */
const ROOM_TO_WALK = 10

/** How much room a foe has to walk there. What flies has enough. */
const roomToWalk = ({ grid }: Room, { kind, x, y }: Foe) => {
  if (kindOf(kind).flies) return ROOM_TO_WALK
  const [column, row] = cellOf({ x, y })
  const goesOn = (at: number) =>
    isHeld(grid, at, row) && cellAt(grid, at, row) !== "solid"
  let [left, right] = [column, column]
  while (left > 0 && goesOn(left - 1)) left -= 1
  while (right < grid[0].length - 1 && goesOn(right + 1)) right += 1
  return Math.min(right - left + 1, ROOM_TO_WALK)
}

/** Those of a foe's places where it has the most room to walk. */
const roomiest = (room: Room, guests: readonly Foe[]) => {
  const most = Math.max(...guests.map((foe) => roomToWalk(room, foe)))
  return guests.filter((foe) => roomToWalk(room, foe) === most)
}

/** What flies has some air over it too, and is seen well. */
const withAir = (foe: Foe): Box => {
  const box = boxOf(foe)
  return kindOf(foe.kind).flies ? { ...box, top: box.top - CELL } : box
}

const isBeside = (one: Foe, other: Foe) => {
  const { left, right, top, bottom } = boxOf(one)
  const about = {
    left: left - ELBOW_ROOM,
    right: right + ELBOW_ROOM,
    top,
    bottom,
  }
  return between(one, other) > APART && !overlaps(about, boxOf(other))
}

/** Those of a second group that are neither too near nor too far, if there are any. */
const nearOf = (guests: readonly Foe[], hero: Place) => {
  const farOf = (foe: Foe) => between(foe, hero)
  const near = guests.filter((foe) => farOf(foe) < NEAR)
  const good = near.filter((foe) => farOf(foe) > NOT_NEAR)
  if (good.length > 0) return good
  return guests.filter((foe) => farOf(foe) > SECOND_NOT_NEAR)
}

/** Finds a place for each of the next wave, away from the hero. */
const announce = (run: Run, room: Room, siege: Siege) => {
  const wave = siege.waves.shift() ?? []
  const isLed = siege.hasLord && siege.waves.length === 0
  const { hero } = run
  const isSecond = siege.gates.length === 0
  const floors = floorsOf(room, siege)
  siege.steps = 0
  const isClear = (foe: Foe) => between(foe, hero) > SECOND_NOT_NEAR
  wave.forEach((kind, i) => {
    const high = kindOf(kind).flies ? FLIES_AT : 0
    const made = floors
      .filter(({ x, y }) => fitsAt(kind, room.grid, x, y))
      .map(({ x, y }) => createFoe(kind, nextIdIn(room), x, y - high))
      .filter((foe) => isFree(room, withAir(foe)))
      .filter((foe) =>
        [...room.foes, ...siege.coming].every((other) => isBeside(foe, other)),
      )
      .toSorted((a, b) => between(b, hero) - between(a, hero))
    const lords =
      isLed && i === 0
        ? made.flatMap((foe) => crowned(foe, room, siege.doors) ?? [])
        : []
    const guests = lords.length > 0 ? lords : made
    const far = guests.filter((foe) => between(foe, hero) > NOT_NEAR)
    const inSight = guests.filter((foe) => isInFullSight(foe, run))
    const farSeen = inSight.filter((foe) => far.includes(foe))
    // Rather nearer than out of sight, as then somebody would have to search for it.
    const seen =
      isSecond || farSeen.length === 0 ? nearOf(inSight, hero) : farSeen
    const nearest = isSecond ? guests.slice(0, 1) : []
    const unseen = far.length > 0 ? far.slice(-1) : nearest
    // Those who come without gates are all seen, or fewer of them come.
    const isNeeded = siege.coming.length === 0 && i === wave.length - 1
    const others = isSecond && !isNeeded ? [] : unseen
    const good = seen.length > 0 ? seen : others.filter(isClear)
    // Where there is no room for one more, it stays away.
    if (good.length === 0) {
      room.lostFoes -= 1
      expectLess(room, kind)
    } else siege.coming.push(pick(run, roomiest(room, good)))
  })
  run.events.push({ type: "waveComes", x: hero.x, y: hero.y })
}

const arrive = (run: Run, room: Room, siege: Siege) => {
  for (const foe of siege.coming) {
    foe.facing = foe.x < run.hero.x ? 1 : -1
    foe.stunSteps = DAZED_STEPS
    room.foes.push(foe)
    const y = foe.y - foe.height / 2
    run.events.push({ type: "arrived", x: foe.x, y })
  }
  // Only now, as those who came had their numbers before. Who walks in comes alone.
  for (const foe of siege.coming) {
    if (!kindOf(foe.kind).flies) continue
    const others = joinSwarm(room, foe)
    for (const other of others) other.stunSteps = DAZED_STEPS
    expectMore(
      room,
      others.map(({ kind }) => kind),
    )
    room.lostFoes += others.length
  }
  siege.coming = []
  siege.steps = 0
}

/**
 * Places next to the hero, but not on it, nor in front of what else there is. The best
 * is first.
 */
const placesBeside = (run: Run, room: Room, siege: Siege): Place[] => {
  const { hero } = run
  const { seller } = run.finds
  const others = [
    ...room.lecterns,
    ...room.pieces,
    ...(seller?.room === run.at ? [seller] : []),
  ]
  const places = floorsOf(room, siege).filter(
    (place) => between(place, hero) > APART,
  )
  const free = places.filter((place) =>
    others.every((other) => between(place, other) > FROM_OTHERS),
  )
  return (free.length > 0 ? free : places).toSorted(
    (a, b) =>
      Math.abs(between(a, hero) - HOARD_FROM) -
      Math.abs(between(b, hero) - HOARD_FROM),
  )
}

const open = (run: Run, room: Room, siege: Siege) => {
  siege.state = "won"
  for (const { column, row, was } of siege.bars) room.grid[row][column] = was
  siege.bars = []
  colorRoom(room)
  const { hero } = run
  const places = placesBeside(run, room, siege)
  if (siege.isGuard) {
    run.events.push({ type: "gatesOpened", x: hero.x, y: hero.y })
    giveFirst(run, places[0] ?? hero)
    return
  }
  const [{ x, y }] = places
  room.props.push({
    kind: "hoard",
    id: nextIdIn(room),
    x,
    y,
    hits: PROPS.hoard.hits,
  })
  run.events.push({ type: "gatesOpened", x, y })
  const isClear = (place: Place) => between(place, { x, y }) > FROM_OTHERS
  giveFirst(run, places.find(isClear) ?? hero)
}

/** Those that were about to come wait until the hero is there again. */
export const callBack = ({ siege }: Room) => {
  if (!siege || siege.coming.length === 0) return
  siege.waves.unshift(siege.coming.map(({ kind }) => kind))
  siege.coming = []
  siege.steps = 0
}

/** Shuts the gates, sends the waves, and opens the gates again. */
export const stepSiege = (run: Run) => {
  const room = run.rooms[run.at]
  const { siege } = room
  if (!siege || siege.state === "won" || run.ending) return
  const hasGates = siege.gates.length > 0
  if (hasGates && siege.state === "open") {
    // Nobody is locked in with the hunter.
    const isLetBe = isGoingIn(run) || isHere(run)
    if (isClearOfDoors(run, siege) && !isLetBe) {
      shut(run, room, siege)
      follow(run, room, siege)
    }
    return
  }
  if (hasGates) clearGates(run, room, siege)
  if (siege.coming.length > 0) {
    siege.steps += 1
    if (siege.steps >= COMING_STEPS) arrive(run, room, siege)
    return
  }
  const isLast = siege.waves.length === 0
  const standing = isLast || run.part === 0 ? 0 : STILL_STANDING
  if (holdersOf(room).length > standing) {
    siege.steps = 0
    return
  }
  siege.steps += 1
  if (siege.steps < (hasGates ? PEACE_STEPS : SECOND_PEACE_STEPS)) return
  if (siege.waves.length > 0) announce(run, room, siege)
  else if (hasGates) open(run, room, siege)
  else {
    siege.state = "won"
    colorRoom(room)
  }
}
