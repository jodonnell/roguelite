import type { Direction } from "@/src/sim/body"
import { CELL, cellAt, type Grid, isSlope, slantAt } from "@/src/sim/grid"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * How the Bridegone gets over the roofs: on his feet along them, and in great leaps over
 * the gaps, and up onto the washing and the chimneys.
 */

export type Spot = Readonly<{ x: number; y: number }>

/** A place where he can stop, and the line or the chimney that it is on. */
export type Stop = Spot & Readonly<{ on: number | null }>

type Leap = Readonly<{
  from: Spot
  to: Stop
  rise: number
  steps: number
  done: number
}>

/** What he is up to. It is never changed in place. */
export type Flight = Readonly<{
  /** To which end of the roofs he is off: at first away from the door that the hero came in by. */
  way: Direction
  goal: Stop | null
  leap: Leap | null
  /** The line or the chimney that he stands on. */
  on: number | null
  /** He has fallen over the kettles, and carries them under his arm for a while. */
  isHugged: boolean
  /** He is off to another house, as fast as the hero and no faster. */
  isLong: boolean
  /** What he does next, one after the other, before he is out of breath. */
  row: readonly string[]
  /** What he has done last, and how often in a row. */
  again: number
  /** The last of the kettles, how fast it falls, and where it was a step ago. */
  kettles: Spot
  falls: number
  wasKettles: Spot
  /** So long is the string between them now: it pays out as he bolts, and snaps tight. */
  rope: number
  /** The health that he had at the last blow, and for how many steps there was none. */
  had: number
  quiet: number
  /** What blows in a row have taken from him, as a part of all his health. */
  shaken: number
  /** Where he runs when he runs at somebody. */
  rush: number
  /** For how many steps he has panted with the hero beside him. */
  breath: number
}>

/** His place on a chimney is so high over where it stands. */
export const POT_TOP = 57
const LEAP_PULL = 1.15
/** How high over the higher end a leap goes. */
const OVER = 54
/** From so near he leaps up onto something. */
const LEAPS_FROM = 4.4 * CELL
/** From up there he leaps down so far ahead. */
const LEAPS_DOWN = 4 * CELL
const AHEAD = 44
export const piecesOf = ({ rooms, at }: Run, kind: Piece["kind"]) =>
  rooms[at].pieces.filter((piece) => piece.kind === kind)

/** How high the roof is there, or null over a gap: the street under it is the last row. */
export const roofAt = (grid: Grid, x: number): number | null => {
  const column = Math.floor(x / CELL)
  // The walls are no roof.
  if (column < 1 || column > grid[0].length - 2) return null
  for (let row = 1; row < grid.length - 1; row += 1) {
    const cell = cellAt(grid, column, row)
    if (isSlope(cell)) return slantAt(grid, x, row * CELL + 1)
    if (cell === "solid") return row * CELL
  }
  return null
}

/** The nearest place over a roof, if this one is over a gap. */
export const onRoof = (grid: Grid, x: number): Spot => {
  const wide = grid[0].length * CELL
  for (let aside = 0; aside < wide; aside += CELL / 2) {
    for (const at of [x - aside, x + aside]) {
      const y = roofAt(grid, at)
      if (y !== null) return { x: at, y }
    }
  }
  const within = Math.min(wide - 2 * CELL, Math.max(2 * CELL, x))
  return { x: within, y: (grid.length - 1) * CELL }
}

export const flightOf = (foe: Foe): Flight => {
  if (!foe.flight) throw new Error("He hasn't seen anybody yet")
  return foe.flight
}

export const setFlight = (foe: Foe, change: Partial<Flight>) => {
  foe.flight = { ...flightOf(foe), ...change }
}

export const leapTo = (foe: Foe, to: Stop, speed: number, over = OVER) => {
  const from = { x: foe.x, y: foe.y }
  const rise = Math.max(0, from.y - to.y) + over
  const down = rise - (from.y - to.y)
  const falls = Math.sqrt((2 * rise) / LEAP_PULL)
  const lands = Math.sqrt((2 * down) / LEAP_PULL)
  const least = Math.abs(to.x - from.x) / (speed * 1.35)
  const steps = Math.ceil(Math.max(falls + lands, least))
  setFlight(foe, { leap: { from, to, rise, steps, done: 0 }, on: null })
}

const placeIn = ({ from, to, rise, steps, done }: Leap): Spot => {
  const part = Math.min(1, done / steps)
  const down = rise - (from.y - to.y)
  const top = Math.sqrt(rise) / (Math.sqrt(rise) + Math.sqrt(down))
  const y =
    part < top
      ? from.y - rise * (1 - (1 - part / top) ** 2)
      : to.y - down * (1 - ((part - top) / (1 - top)) ** 2)
  return { x: from.x + (to.x - from.x) * part, y }
}

export const goTo = (foe: Foe, { x, y }: Spot) => {
  foe.vx = x - foe.x
  foe.vy = y - foe.y
}

/** Goes on with a leap, if he is in one. Tells whether he is. */
export const stepLeap = (foe: Foe): boolean => {
  const { leap } = flightOf(foe)
  if (!leap) return false
  const next = { ...leap, done: leap.done + 1 }
  goTo(foe, placeIn(next))
  const isDown = next.done >= next.steps
  setFlight(foe, { leap: isDown ? null : next, on: isDown ? next.to.on : null })
  return true
}

/** Stands where he is. */
export const stay = (foe: Foe) => {
  foe.vx = 0
  foe.vy = 0
}

/** Over the next gap, or down from where he stands, at least so far ahead. */
const landBeyond = (
  foe: Foe,
  grid: Grid,
  way: Direction,
  ahead: number,
  speed: number,
) => {
  const wide = grid[0].length * CELL
  let x = foe.x + way * ahead
  while (roofAt(grid, x) === null && x > 0 && x < wide) x += way * (CELL / 2)
  leapTo(foe, { ...onRoof(grid, x), on: null }, speed)
}

/** Whether there is a roof on that side at all. Where there is none he runs on the floor. */
const hasRoof = (grid: Grid, from: number, way: Direction) => {
  for (let x = from; x > 0 && x < grid[0].length * CELL; x += way * CELL) {
    if (roofAt(grid, x) !== null) return true
  }
  return false
}

/** Runs to where he wants to be, so fast. Tells whether he is there. */
export const runTo = (foe: Foe, run: Run, goal: Stop, speed: number) => {
  if (stepLeap(foe)) return false
  const { grid } = run.rooms[run.at]
  const { on } = flightOf(foe)
  const far = goal.x - foe.x
  const way: Direction = far < 0 ? -1 : 1
  if (Math.abs(far) > 1) foe.facing = way
  const isLevel = on === goal.on
  const x = Math.abs(far) <= speed ? goal.x : foe.x + way * speed
  // He looks no farther than to where he stops, or he would leap past it again and again.
  const ahead = Math.abs(far) < AHEAD ? goal.x : foe.x + way * AHEAD
  const isGap = on === null && x !== goal.x && roofAt(grid, ahead) === null
  const isOverGap = isGap && hasRoof(grid, ahead, way)
  if (!isLevel && Math.abs(far) < LEAPS_FROM) leapTo(foe, goal, speed)
  else if (!isLevel && on !== null) {
    landBeyond(foe, grid, way, LEAPS_DOWN, speed)
  } else if (isOverGap) landBeyond(foe, grid, way, AHEAD, speed)
  else {
    goTo(foe, { x, y: on === null ? (roofAt(grid, x) ?? foe.y) : goal.y })
    return isLevel && x === goal.x
  }
  stepLeap(foe)
  return false
}
