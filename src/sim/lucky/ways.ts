import {
  CELL,
  type Grid,
  hasSpikes,
  isSlope,
  isStoneAt,
  isThin,
  SLOPES,
} from "@/src/sim/grid"
import type { Door } from "@/src/sim/rooms/template"

/*
 * The ways through a room for somebody on feet: along floors and slopes, up by jumps
 * that a hero can do with nothing found or bought, and down from ledges. Whoever goes
 * by these can be followed.
 */

export type Spot = Readonly<{ x: number; y: number }>

/** From one place to the next: on its feet, or through the air for so many steps. */
export type Hop = Spot &
  Readonly<{ isLeap: boolean; steps: number; rise: number }>

/** What gets through has to be no larger than a hero, whoever it is. */
const HALF = 24
const HIGH = 118
/** So many cells up gets a basic jump, and so many aside by how far up it goes. */
const MOST_UP = 3
const ASIDE = [4, 4, 4, 3] as const
const ASIDE_DOWN = 5
/** How high over the higher end of it a jump goes. */
const OVER = 34
const PULL = 1.15
/** It takes so long to walk over a cell, as a jump is counted in steps. */
export const WALK_STEPS = 7
export const CROUCH = 8
const LOOKS = 10

/** What one can stand on of the furniture, as that is now. */
type Board = Readonly<{ left: number; right: number; y: number }>

type Place = Spot &
  Readonly<{
    column: number
    /** One can let go of it, and fall through. */
    isThin: boolean
    isSlope: boolean
  }>

const isFree = (grid: Grid, x: number, y: number, half = HALF) => {
  for (let up = 4; up <= HIGH; up += 38) {
    if (isStoneAt(grid, x - half, y - up)) return false
    if (isStoneAt(grid, x + half, y - up)) return false
  }
  return true
}

/** Where one stands in the middle of a cell that is a floor, clear of spikes. */
const placeOn = (grid: Grid, column: number, row: number): Place | null => {
  const cell = grid[row][column]
  const isSlant = isSlope(cell)
  if (cell !== "solid" && !isThin(cell) && !isSlant) return null
  const x = (column + 0.5) * CELL
  if (hasSpikes(grid, x - HALF, x + HALF, row * CELL - 1)) return null
  const [left, right] = isSlant ? SLOPES[cell] : [0, 0]
  const y = row * CELL + (left + right) / 2
  // Its feet reach into a slope on the higher side.
  const isOpen = isFree(grid, x, isSlant ? y - CELL / 2 : y, isSlant ? 8 : HALF)
  return isOpen
    ? { x, y, column, isThin: isThin(cell), isSlope: isSlant }
    : null
}

/** All places to stand in a room. */
const placesOf = (grid: Grid, boards: readonly Board[]): Place[] => {
  const places: Place[] = []
  for (let row = 1; row < grid.length; row += 1) {
    for (let column = 0; column < grid[0].length; column += 1) {
      const place = placeOn(grid, column, row)
      if (place) places.push(place)
    }
  }
  for (const { left, right, y } of boards) {
    for (let column = 0; column < grid[0].length; column += 1) {
      const x = (column + 0.5) * CELL
      if (x < left || x > right || !isFree(grid, x, y)) continue
      places.push({ x, y, column, isThin: true, isSlope: false })
    }
  }
  return places
}

/** How long a jump takes, and how high over its start it gets. */
const leapOver = (from: Spot, to: Spot) => {
  const up = Math.max(0, from.y - to.y) + OVER
  const down = up - (from.y - to.y)
  const steps = Math.sqrt((2 * up) / PULL) + Math.sqrt((2 * down) / PULL)
  return { steps: Math.ceil(steps), rise: up }
}

/** Where it is in a jump, by the part of it that is over. */
export const placeInLeap = (
  from: Spot,
  to: Spot,
  rise: number,
  part: number,
) => {
  const down = rise - (from.y - to.y)
  const top = Math.sqrt(rise) / (Math.sqrt(rise) + Math.sqrt(down))
  const y =
    part < top
      ? from.y - rise * (1 - (1 - part / top) ** 2)
      : to.y - down * (1 - ((part - top) / (1 - top)) ** 2)
  return { x: from.x + (to.x - from.x) * part, y }
}

const isClearLeap = (grid: Grid, from: Spot, to: Spot, rise: number) => {
  for (let i = 1; i < LOOKS; i += 1) {
    const { x, y } = placeInLeap(from, to, rise, i / LOOKS)
    if (!isFree(grid, x, y)) return false
  }
  return true
}

const hopTo = (to: Spot, steps: number, rise = 0): Hop => ({
  ...to,
  isLeap: rise > 0,
  steps,
  rise,
})

const isNext = (from: Place, to: Place) => {
  if (Math.abs(to.column - from.column) !== 1) return false
  const up = Math.abs(to.y - from.y)
  return up < 1 || ((from.isSlope || to.isSlope) && up <= CELL)
}

/** How one gets from one place to another in one go, if that can be done. */
const hopBetween = (grid: Grid, from: Place, to: Place): Hop | null => {
  const aside = Math.abs(to.column - from.column)
  const up = from.y - to.y
  if (up > MOST_UP * CELL) return null
  if (aside > (up > 0 ? ASIDE[Math.ceil(up / CELL)] : ASIDE_DOWN)) return null
  if (isNext(from, to)) return hopTo(to, WALK_STEPS)
  // Straight down goes only who lets go of a ledge.
  if (aside === 0 && up <= 0 && !from.isThin) return null
  const { steps, rise } = leapOver(from, to)
  if (!isClearLeap(grid, from, to, rise)) return null
  return hopTo(to, steps + CROUCH, rise)
}

/** A room as somebody on feet knows it, until something in it changes. */
export type Net = Readonly<{
  grid: Grid
  places: readonly Place[]
  /** From each place, as far as that was looked at. */
  hops: Map<number, readonly Readonly<{ to: number; hop: Hop }>[]>
}>

export const netOf = (grid: Grid, boards: readonly Board[] = []): Net => ({
  grid,
  places: placesOf(grid, boards),
  hops: new Map(),
})

const hopsFrom = ({ grid, places, hops }: Net, from: number) => {
  const known = hops.get(from)
  if (known) return known
  const found = places.flatMap((place, to) => {
    const hop = to === from ? null : hopBetween(grid, places[from], place)
    return hop ? [{ to, hop }] : []
  })
  hops.set(from, found)
  return found
}

export type Ways = Readonly<{
  net: Net
  from: number
  /** How many steps it is to each place that one gets to. */
  steps: ReadonlyMap<number, number>
  before: ReadonlyMap<number, Readonly<{ from: number; hop: Hop }>>
}>

/** The nearest place to stand. It rather falls than that it is lifted. */
const placeNear = ({ places }: Net, { x, y }: Spot): number => {
  const farTo = (place: Place) =>
    Math.abs(place.x - x) * 1.5 +
    Math.abs(place.y - y) * (place.y < y - 1 ? 3 : 1)
  let best = -1
  let least = Infinity
  for (const [at, place] of places.entries()) {
    const far = farTo(place)
    if (far >= least) continue
    least = far
    best = at
  }
  return best
}

/** All the ways from a place. */
export const waysFrom = (net: Net, spot: Spot): Ways => {
  const from = placeNear(net, spot)
  const steps = new Map<number, number>()
  const before = new Map<number, { from: number; hop: Hop }>()
  if (from < 0) return { net, from, steps, before }
  /** What is to be looked at after so many steps. */
  const turns: (number[] | undefined)[] = [[from]]
  steps.set(from, 0)
  for (let now = 0; now < turns.length; now += 1) {
    for (const place of turns[now] ?? []) {
      if (steps.get(place) !== now) continue
      for (const { to, hop } of hopsFrom(net, place)) {
        const all = now + hop.steps
        if (all >= (steps.get(to) ?? Infinity)) continue
        steps.set(to, all)
        before.set(to, { from: place, hop })
        const turn = (turns[all] ??= [])
        turn.push(to)
      }
    }
  }
  return { net, from, steps, before }
}

/** One after the other, from where the ways begin to a place. */
export const pathTo = ({ from, before }: Ways, to: number): Hop[] => {
  const path: Hop[] = []
  for (let at = to; at !== from;) {
    const last = before.get(at)
    if (!last) return []
    path.push(last.hop)
    at = last.from
  }
  return path.toReversed()
}

/** Where one is as one goes out by a door. */
const sillOf = ({ side, box }: Door): Spot => {
  const x = (box.left + box.right) / 2
  if (side === "top") return { x, y: box.top + CELL }
  if (side === "bottom") return { x, y: box.bottom + CELL / 2 }
  return { x, y: box.bottom }
}

/** The shortest way out by a door, or null if there is none. */
export const pathOut = (
  ways: Ways,
  door: Door,
): Readonly<{ path: Hop[]; steps: number }> | null => {
  const { grid, places } = ways.net
  const sill = sillOf(door)
  const isSide = door.side === "left" || door.side === "right"
  let best: { to: number; hop: Hop; steps: number } | null = null
  for (const [to, far] of ways.steps) {
    const place = places[to]
    const aside = Math.abs(place.x - sill.x)
    const up = place.y - sill.y
    if (aside > 4 * CELL || up > (MOST_UP + 0.5) * CELL || up < -4 * CELL)
      continue
    if (isSide && aside < 1 && up === 0) {
      if (!best || best.steps > far)
        best = { to, hop: hopTo(sill, 1), steps: far }
      continue
    }
    const { steps, rise } = leapOver(place, sill)
    const all = far + steps + CROUCH
    if (best && best.steps <= all) continue
    if (!isClearLeap(grid, place, sill, rise)) continue
    best = { to, hop: hopTo(sill, steps + CROUCH, rise), steps: all }
  }
  return (
    best && { path: [...pathTo(ways, best.to), best.hop], steps: best.steps }
  )
}

/** Whether the floor goes on, flat and free, so many cells to both sides. */
export const isStage = ({ places }: Net, { x, y }: Spot, cells: number) => {
  const column = Math.floor(x / CELL)
  const has = new Set<number>()
  for (const place of places) {
    if (place.y === y && !place.isSlope) has.add(place.column)
  }
  for (let at = column - cells; at <= column + cells; at += 1) {
    if (!has.has(at)) return false
  }
  return true
}
