import type { Almanac } from "./almanac"
import { type Box, boxOf, overlaps } from "./body"
import { crowned, isFree } from "./champions/court"
import { colorRoom } from "./color"
import type { FoeName } from "./foes"
import type { Foe } from "./foes/foe"
import { CELL, type Cell, cellAt, type Grid, isSlope } from "./grid"
import { PROPS } from "./props"
import { draw, type Keeper, pick } from "./random"
import { nextIdIn } from "./room"
import { rooms } from "./rooms"
import { type Plan } from "./rooms/template"
import { isInFullSight } from "./sight"
import type { Room, Run } from "./state"
import { createFoe, kindOf } from "./stepFoes"

/*
 * A room that shuts its gates behind the hero, and opens them when two or three
 * waves of foes have fallen. Then there is a hoard. It is one of the halls that
 * there are, and holds nobody who doesn't walk in.
 */

/** A gate, and what was in its cells before it came down. */
type Bar = Readonly<{ column: number; row: number; was: Cell }>

export type Siege = {
  state: "open" | "shut" | "won"
  /** The doorways that have a gate. */
  gates: readonly Box[]
  /** All doorways of the room, also those that are walled up. */
  doors: readonly Box[]
  /** How many waves there are, with the foes that are there at first. */
  count: number
  /** Those that are still to come. */
  waves: FoeName[][]
  /** Whether a champion leads the last of them. */
  hasLord: boolean
  /** The first foes, near whose homes the others arrive. */
  homes: readonly Foe[]
  /** Those that are about to arrive. Their places are shown. */
  coming: Foe[]
  /** For how long there has been peace, or a wave has been about to come. */
  steps: number
  bars: Bar[]
}

/** So many castles in a hundred have such a room. */
const ODDS = 75
const LEAST_AWAY = 2
const LEAST_FOES = 2
/** From here on there are three waves, and a champion comes with the last. */
const FAR = 4
/** The hero is this far away from all doors when the gates come down. */
const CLEAR = CELL
const PEACE_STEPS = 40
export const COMING_STEPS = 64
/** Those that have just arrived look about before they do anything. */
const DAZED_STEPS = 26
/** They arrive no nearer to the hero than this, if there is a place. */
const NOT_NEAR = 4 * CELL
const CLEAR_OF_DOORS = 2 * CELL
const APART = 1.5 * CELL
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

/** Lets a room that is this far away have waves. */
const besiege = (
  keeper: Keeper,
  room: Room,
  plan: Plan,
  { away, exits }: Pick<Run["castle"]["rooms"][number], "away" | "exits">,
  almanac: Almanac,
) => {
  const guests = guestsOf(room, almanac)
  const isFar = away >= FAR && almanac.has("custom", "champions")
  const waves = Array.from({ length: isFar ? 2 : 1 }, (_, i) =>
    Array.from({ length: isFar && i === 0 ? 3 : 2 }, () =>
      pick(keeper, guests),
    ),
  )
  room.siege = {
    state: "open",
    gates: exits.map(({ door }) => plan.doors[door].box),
    doors: doorsOf(plan),
    count: waves.length + 1,
    waves,
    hasLord: isFar,
    homes: room.foes.map((foe) => ({ ...foe })),
    coming: [],
    steps: 0,
    bars: [],
  }
  room.lostFoes += waves.flat().length
}

const hasLord = ({ foes }: Room) => foes.some(({ reign }) => reign)

/** Whether waves can come to a room: some of its foes stand on a floor. */
const isFit = ({ foes }: Room) =>
  foes.length >= LEAST_FOES &&
  foes.some(({ kind }) => !kindOf(kind).flies && kindOf(kind).goesWith)

/**
 * Gives one hall of a castle waves, more often than not. A room of the kind "trap" never
 * has any: behind shut gates, its traps might leave no answer.
 */
export const besiegeOne = (
  keeper: Keeper,
  { rooms: places }: Run["castle"],
  built: readonly Room[],
  plans: readonly Plan[],
  almanac: Almanac,
) => {
  if (!almanac.has("custom", "siege")) return
  const isMissing = draw(keeper, 100) >= ODDS
  if (isMissing && !almanac.isNew("custom", "siege")) return
  const halls = built.flatMap((room, i) =>
    rooms[places[i].template].kind === "hall" &&
    places[i].away >= LEAST_AWAY &&
    !hasLord(room) &&
    isFit(room)
      ? i
      : [],
  )
  if (halls.length === 0) return
  const chosen = pick(keeper, halls)
  besiege(keeper, built[chosen], plans[chosen], places[chosen], almanac)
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

const shut = (run: Run, { grid }: Room, siege: Siege) => {
  siege.state = "shut"
  siege.steps = 0
  for (const { left, right, top, bottom } of siege.gates) {
    for (let row = top / CELL; row < bottom / CELL; row += 1) {
      for (let column = left / CELL; column < right / CELL; column += 1) {
        siege.bars.push({ column, row, was: grid[row][column] })
        grid[row][column] = "solid"
      }
    }
  }
  run.events.push({ type: "gatesShut", x: run.hero.x, y: run.hero.y })
}

type Place = Readonly<{ x: number; y: number }>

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

const floorsOf = ({ grid }: Room, { doors, homes }: Siege) =>
  floorsIn(
    grid,
    doors,
    homes.map(({ homeX: x, homeY: y }) => ({ x, y })),
  )

/** What flies has some air over it too, and is seen well. */
const withAir = (foe: Foe): Box => {
  const box = boxOf(foe)
  return kindOf(foe.kind).flies ? { ...box, top: box.top - CELL } : box
}

/** Finds a place for each of the next wave, away from the hero. */
const announce = (run: Run, room: Room, siege: Siege) => {
  const wave = siege.waves.shift() ?? []
  const isLed = siege.hasLord && siege.waves.length === 0
  const { hero } = run
  const floors = floorsOf(room, siege)
  siege.steps = 0
  wave.forEach((kind, i) => {
    const high = kindOf(kind).flies ? FLIES_AT : 0
    const made = floors
      .map(({ x, y }) => createFoe(kind, nextIdIn(room) + i, x, y - high))
      .filter((foe) => isFree(room, withAir(foe)))
      .filter((foe) => siege.coming.every((o) => between(o, foe) > APART))
      .toSorted((a, b) => between(b, hero) - between(a, hero))
    const lords =
      isLed && i === 0
        ? made.flatMap((foe) => crowned(foe, room, siege.doors) ?? [])
        : []
    const guests = lords.length > 0 ? lords : made
    const far = guests.filter((foe) => between(foe, hero) > NOT_NEAR)
    const seen = far.filter((foe) => isInFullSight(foe, run))
    if (guests.length === 0) room.lostFoes -= 1
    // If none of the places is good, the nearest of the far ones, or the farthest.
    else if (seen.length === 0) siege.coming.push(far.at(-1) ?? guests[0])
    else siege.coming.push(pick(run, seen))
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
  siege.coming = []
  siege.steps = 0
}

const open = (run: Run, room: Room, siege: Siege) => {
  siege.state = "won"
  for (const { column, row, was } of siege.bars) room.grid[row][column] = was
  siege.bars = []
  const { hero } = run
  const { seller } = run.finds
  const others = [
    ...room.stands,
    ...room.lecterns,
    ...room.pieces,
    ...(seller?.room === run.at ? [seller] : []),
  ]
  // Next to the hero, but not on it, nor in front of what else there is.
  const places = floorsOf(room, siege).filter(
    (place) => between(place, hero) > APART,
  )
  const free = places.filter((place) =>
    others.every((other) => between(place, other) > FROM_OTHERS),
  )
  const [{ x, y }] = (free.length > 0 ? free : places).toSorted(
    (a, b) =>
      Math.abs(between(a, hero) - HOARD_FROM) -
      Math.abs(between(b, hero) - HOARD_FROM),
  )
  room.props.push({
    kind: "hoard",
    id: nextIdIn(room),
    x,
    y,
    hits: PROPS.hoard.hits,
  })
  colorRoom(room)
  run.events.push({ type: "gatesOpened", x, y })
}

/** Shuts the gates, sends the waves, and opens the gates again. */
export const stepSiege = (run: Run) => {
  const room = run.rooms[run.at]
  const { siege } = room
  if (!siege || siege.state === "won" || run.ending) return
  if (siege.state === "open") {
    if (isClearOfDoors(run, siege)) shut(run, room, siege)
    return
  }
  if (siege.coming.length > 0) {
    siege.steps += 1
    if (siege.steps >= COMING_STEPS) arrive(run, room, siege)
    return
  }
  if (room.foes.length > 0) {
    siege.steps = 0
    return
  }
  siege.steps += 1
  if (siege.steps < PEACE_STEPS) return
  if (siege.waves.length > 0) announce(run, room, siege)
  else open(run, room, siege)
}
