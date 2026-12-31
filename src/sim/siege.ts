import { type Box, boxOf, overlaps } from "./body"
import { crowned } from "./champions/court"
import { colorRoom } from "./color"
import { placesNear } from "./company"
import type { FoeName } from "./foes"
import type { Foe } from "./foes/foe"
import { CELL, type Cell } from "./grid"
import { PROPS } from "./props"
import { draw, type Keeper, pick } from "./random"
import { nextIdIn } from "./room"
import { rooms } from "./rooms"
import { type Plan, SIDES } from "./rooms/template"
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
const COMING_STEPS = 64
/** Those that have just arrived look about before they do anything. */
const DAZED_STEPS = 26
/** They arrive no nearer to the hero than this, if there is a place. */
const NOT_NEAR = 4 * CELL

const doorsOf = ({ doors }: Plan) => Object.values(doors)

/** Who may come in the waves: all that go with those that are there. */
const guestsOf = ({ foes }: Room): FoeName[] => {
  const kinds = foes.map(({ kind }) => kind)
  const all = [
    ...kinds,
    ...kinds.flatMap((kind) => kindOf(kind).goesWith ?? []),
  ]
  // What hangs from a place of its own doesn't come anywhere else.
  return [...new Set(all)].filter(
    (kind) => kindOf(kind).goesWith && kind !== "moonbob",
  )
}

/** Lets a room that is this far away have waves. */
const besiege = (
  keeper: Keeper,
  room: Room,
  plan: Plan,
  { away, exits }: Pick<Run["castle"]["rooms"][number], "away" | "exits">,
) => {
  const guests = guestsOf(room)
  const isFar = away >= FAR
  const waves = Array.from({ length: isFar ? 2 : 1 }, (_, i) =>
    Array.from({ length: isFar && i === 0 ? 3 : 2 }, () =>
      pick(keeper, guests),
    ),
  )
  room.siege = {
    state: "open",
    gates: SIDES.flatMap((side) =>
      exits[side] === undefined ? [] : (plan.doors[side] ?? []),
    ),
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

/** Gives one hall of a castle waves, more often than not. */
export const besiegeOne = (
  keeper: Keeper,
  { rooms: places }: Run["castle"],
  built: readonly Room[],
  plans: readonly Plan[],
) => {
  if (draw(keeper, 100) >= ODDS) return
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
  besiege(keeper, built[chosen], plans[chosen], places[chosen])
}

const isClearOfDoors = ({ hero }: Run, { gates }: Siege) => {
  const { left, right, top, bottom } = boxOf(hero)
  const about = {
    left: left - CLEAR,
    right: right + CLEAR,
    top: top - CLEAR / 2,
    bottom: bottom + CLEAR,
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

/** Finds a place for each of the next wave, away from the hero. */
const announce = (run: Run, room: Room, siege: Siege) => {
  const wave = siege.waves.shift() ?? []
  const isLast = siege.waves.length === 0
  const { hero } = run
  siege.steps = 0
  wave.forEach((kind, i) => {
    const taken: Room = { ...room, foes: siege.coming }
    const near = { room: taken, doors: siege.doors }
    const places = siege.homes.flatMap((home) => [
      { x: home.homeX, y: home.homeY },
      ...placesNear(near, home, kindOf(kind)),
    ])
    const farFrom = ({ x, y }: { x: number; y: number }) =>
      Math.hypot(x - hero.x, y - hero.y)
    const made = places
      .map(({ x, y }) => createFoe(kind, nextIdIn(room) + i, x, y))
      .filter((foe) =>
        siege.coming.every(
          ({ x, y }) => Math.hypot(x - foe.x, y - foe.y) > CELL,
        ),
      )
      // Those that walk need a floor, which only the homes of such have.
      .filter(({ x, y }) => kindOf(kind).flies || isFloor(room, x, y))
      .toSorted((a, b) => farFrom(b) - farFrom(a))
    if (isLast && siege.hasLord && i === 0) {
      const lords = made.flatMap((foe) => crowned(foe, room, siege.doors) ?? [])
      if (lords.length > 0) made.splice(0, made.length, ...lords)
    }
    const far = made.filter((foe) => farFrom(foe) > NOT_NEAR)
    if (made.length > 0) {
      siege.coming.push(far.length > 0 ? pick(run, far) : made[0])
    } else room.lostFoes -= 1
  })
  run.events.push({ type: "waveComes", x: hero.x, y: hero.y })
}

const isFloor = ({ grid }: Room, x: number, y: number) => {
  const under = grid[Math.round(y / CELL)]?.[Math.floor(x / CELL)]
  return under === "solid" || under === "platform"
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
  const floors = siege.homes.filter(({ homeX, homeY }) =>
    isFloor(room, homeX, homeY),
  )
  const [{ homeX: x, homeY: y }] = floors.toSorted(
    (a, b) => Math.abs(a.homeX - run.hero.x) - Math.abs(b.homeX - run.hero.x),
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
