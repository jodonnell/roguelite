import type { Foe } from "./foes/foe"
import { kindOf } from "./foes/kinds"
import { hasRoomFor } from "./hunter/flight"
import {
  CELL,
  type Cell,
  cellAt,
  type Grid,
  isSlope,
  isThin,
  roofIn,
  slantsIn,
} from "./grid"

/*
 * The way of a foe through a room, for a body of its size: through the air if it flies, and
 * else along floors, down from ledges, and by hops as high as its weight lets it.
 */

/** One piece of the way: where its feet are then, and how it gets there. */
export type Stop = Readonly<{
  x: number
  y: number
  how: "fly" | "walk" | "drop" | "hop"
}>

type Spot = Readonly<{ x: number; y: number }>
type Body = Pick<Foe, "kind" | "x" | "y" | "width" | "height">
type Step = Readonly<{ to: number; how: Stop["how"]; cost: number }>

/** What is as wide as a gap of so many cells fits into it only beside the middle of a cell. */
const SHIFTS = [0, -CELL / 2, CELL / 2]
/** On a slope only its middle counts. */
const ON_SLOPES = 20
/** Whoever is heavier than this gets up no more than one step. */
const HEAVY = 3
const HOPS_UP = { light: 3, heavy: 1 }
const HOPS_ASIDE = 3
/** A hop costs as much as so many cells on foot, so nobody hops without need. */
const HOP_COSTS = 4
/** Its place may be nowhere near the middle of a cell, as beside a wall. */
const BEGINS_ASIDE = [0, -1, 1, -2, 2]

const ALL_WAYS = [-1, 0, 1].flatMap((right) =>
  [-1, 0, 1].flatMap((down) => (right || down ? [[right, down] as const] : [])),
)

const holdsUp = (cell: Cell) =>
  cell === "solid" || isThin(cell) || isSlope(cell)

/** Where a body of this size fits in, and what of it stands on something. */
const sizeUp = (grid: Grid, { kind, width, height }: Body) => {
  const wide = grid[0].length
  const { flies, weight } = kindOf(kind)
  const isSlanting = !flies && slantsIn(grid).slopes
  const size = {
    width: isSlanting ? ON_SLOPES : width,
    height: isSlanting ? height - CELL : height - 4,
  }
  /** Which of the shifts fits in each cell, if that was asked for: -1 is none. */
  const known = new Int8Array(wide * grid.length)
  const UNKNOWN = 0
  const spotOf = (key: number): Spot => ({
    x: ((key % wide) + 0.5) * CELL + (SHIFTS[known[key] - 1] ?? 0),
    y: (Math.floor(key / wide) + 1) * CELL,
  })
  const isOpen = (column: number, row: number) => {
    const cell = cellAt(grid, column, row)
    return cell !== "solid" && !isSlope(cell)
  }
  /** Whether a roof comes down on it somewhere. The ground that rises beside it is none. */
  const isUnderRoof = ({ x, y }: Spot): boolean => {
    const top = Math.floor((y - height) / CELL)
    for (let row = top; (row + 1) * CELL < y; row += 1) {
      for (let at = x - width / 2; at < x + width / 2 + CELL; at += CELL) {
        const column = Math.floor(Math.min(at, x + width / 2 - 1) / CELL)
        const cell = cellAt(grid, column, row)
        const isRoof = cell === "solid" || roofIn(cell) !== undefined
        if (isRoof && isOpen(column, row + 1)) return true
      }
    }
    return false
  }
  const fits = (column: number, row: number): boolean => {
    if (column < 1 || column >= wide - 1 || row < 1 || row >= grid.length - 1)
      return false
    const key = row * wide + column
    if (known[key] === UNKNOWN) {
      const { x, y } = spotOf(key)
      const shift = SHIFTS.findIndex((aside) =>
        hasRoomFor(grid, {
          x: x + aside,
          y: isSlanting ? y - CELL : y,
          ...size,
        }),
      )
      known[key] = shift < 0 ? -1 : shift + 1
    }
    if (isSlanting && known[key] > 0 && isUnderRoof(spotOf(key)))
      known[key] = -1
    return known[key] > 0
  }
  const columnsAt = (key: number): number[] => {
    const { x } = spotOf(key)
    const first = Math.floor((x - width / 2 + 0.01) / CELL)
    const last = Math.floor((x + width / 2 - 0.01) / CELL)
    return Array.from({ length: last - first + 1 }, (_, i) => first + i)
  }
  /** What is right under its feet, from one side of it to the other. */
  const under = (column: number, row: number): Cell[] =>
    isSlanting && isSlope(cellAt(grid, column, row))
      ? [cellAt(grid, column, row)]
      : columnsAt(row * wide + column).map((at) => {
          const cell = cellAt(grid, at, row + 1)
          // It sinks into a slope at its side.
          return isSlope(cell) && at !== column ? "empty" : cell
        })
  const stands = (column: number, row: number) =>
    under(column, row).some(holdsUp)
  /** Where it lands from here, if it lands. */
  const landsAt = (column: number, from: number): number | null => {
    for (let row = from; fits(column, row); row += 1)
      if (stands(column, row)) return row
    return null
  }
  return { wide, spotOf, fits, under, stands, landsAt, weight, flies }
}
type Sized = ReturnType<typeof sizeUp>

const flightsFrom = ({ wide, fits }: Sized, column: number, row: number) =>
  ALL_WAYS.flatMap(([right, down]): Step[] => {
    const isFree =
      fits(column + right, row + down) &&
      fits(column + right, row) &&
      fits(column, row + down)
    const to = (row + down) * wide + column + right
    return isFree ? [{ to, how: "fly", cost: right && down ? 3 : 2 }] : []
  })

const walksFrom = (sized: Sized, column: number, row: number): Step[] => {
  const { wide, fits, under, stands, landsAt, weight } = sized
  const steps: Step[] = []
  const go = (to: number, at: number, how: Stop["how"], cost: number) =>
    steps.push({ to: at * wide + to, how, cost })
  for (const way of [-1, 1]) {
    const next = column + way
    // Up a slope it gets a row higher, and down from a ledge as far as it falls.
    const isUp = under(column, row).some(isSlope) && !stands(next, row)
    const climbs = fits(next, row - 1) && stands(next, row - 1)
    const at = fits(next, row) && !isUp ? landsAt(next, row) : null
    if (at !== null) go(next, at, "walk", 2 + Math.min(2, at - row))
    else if (climbs && (isSlope(under(next, row - 1)[0]) || isUp))
      go(next, row - 1, "walk", 2)
  }
  const floor = under(column, row)
  if (floor.every((cell) => cell === "empty" || isThin(cell))) {
    const at = landsAt(column, row + 1)
    if (at !== null) go(column, at, "drop", 2)
  }
  const most = weight < HEAVY ? HOPS_UP.light : HOPS_UP.heavy
  for (let up = 0; up <= most && fits(column, row - up); up += 1) {
    for (const way of [-1, 1]) {
      for (let aside = 1; aside <= HOPS_ASIDE; aside += 1) {
        const [to, at] = [column + way * aside, row - up]
        if (!fits(to, at)) break
        if (stands(to, at) && (up > 0 || aside > 1))
          go(to, at, "hop", HOP_COSTS + 2 * aside)
      }
    }
    if (up > 0 && stands(column, row - up))
      go(column, row - up, "hop", HOP_COSTS)
  }
  return steps
}

/** Leaves out each stop that lies straight on the way from one to the next. */
const straight = (way: readonly Stop[]): Stop[] =>
  way.filter((stop, i) => {
    const [before, after] = [way[i - 1], way[i + 1]]
    if (!before || !after || stop.how === "drop" || stop.how === "hop")
      return true
    if (before.how !== stop.how || after.how !== stop.how) return true
    return (
      stop.x - before.x !== after.x - stop.x ||
      stop.y - before.y !== after.y - stop.y
    )
  })

/**
 * The way to the nearest place, as it goes, that is good enough, or null if it gets to none.
 */
export const wayTo = (
  grid: Grid,
  body: Body,
  isGood: (spot: Spot) => boolean,
): Stop[] | null => {
  const sized = sizeUp(grid, body)
  const { wide, spotOf, fits, landsAt, flies } = sized
  const column = Math.floor(body.x / CELL)
  const row = Math.round(body.y / CELL) - 1
  const costs = new Map<number, number>()
  const before = new Map<number, Readonly<{ from: number; stop: Stop }>>()
  /** What is to be looked at, by what it costs to get there. */
  const turns: (number[] | undefined)[] = []
  const add = (from: number, { to, how, cost }: Step) => {
    if (cost >= (costs.get(to) ?? Infinity)) return
    costs.set(to, cost)
    before.set(to, { from, stop: { ...spotOf(to), how } })
    const turn = (turns[cost] ??= [])
    turn.push(to)
  }
  for (const aside of BEGINS_ASIDE) {
    const at = flies ? row : landsAt(column + aside, row)
    if (at === null || !fits(column + aside, at)) continue
    const how = flies ? "fly" : "walk"
    add(-1, { to: at * wide + column + aside, how, cost: 2 * Math.abs(aside) })
  }
  for (let now = 0; now < turns.length; now += 1) {
    for (const key of turns[now] ?? []) {
      if (costs.get(key) !== now) continue
      if (isGood(spotOf(key))) {
        const way: Stop[] = []
        for (let at = key; at !== -1;) {
          const last = before.get(at)
          if (!last) break
          way.push(last.stop)
          at = last.from
        }
        return straight(way.toReversed())
      }
      const from = flies ? flightsFrom : walksFrom
      for (const step of from(sized, key % wide, Math.floor(key / wide)))
        add(key, { ...step, cost: now + step.cost })
    }
  }
  return null
}
