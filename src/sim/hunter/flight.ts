import type { Body } from "@/src/sim/body"
import {
  CELL,
  type Cell,
  cellAt,
  type Grid,
  isSlope,
  isStoneAt,
  roofIn,
} from "@/src/sim/grid"

/*
 * The way of the bat through a room. It is no larger than a cell, so it gets through
 * wherever there is air: over ledges, through thin floors, up any shaft. It goes from the
 * middle of one cell to the next, and straight ahead where nothing is in between.
 */

export type Spot = Readonly<{ x: number; y: number }>

/** The bat has room for its body in this much to each side of its middle. */
export const BAT_HALF = 27

const isAir = (cell: Cell) =>
  cell !== "solid" && !isSlope(cell) && roofIn(cell) === undefined

const FAR = 0xffff

type Field = Readonly<{ target: number; steps: Uint16Array }>
/** The last one of each room, as nearly always the next step asks for the same. */
const known = new WeakMap<Grid, Field>()

const keyAt = (grid: Grid, { x, y }: Spot): number => {
  const column = Math.max(0, Math.min(grid[0].length - 1, Math.floor(x / CELL)))
  const row = Math.max(0, Math.min(grid.length - 1, Math.floor(y / CELL)))
  return row * grid[0].length + column
}

const middleOf = (grid: Grid, key: number): Spot => ({
  x: ((key % grid[0].length) + 0.5) * CELL,
  y: (Math.floor(key / grid[0].length) + 0.5) * CELL,
})

const isOpen = (grid: Grid, key: number) => {
  const wide = grid[0].length
  return isAir(grid[Math.floor(key / wide)][key % wide])
}

/** The cells around one, as far as there is a room. */
const around = (grid: Grid, key: number): number[] => {
  const wide = grid[0].length
  const column = key % wide
  const next: number[] = []
  if (column > 0) next.push(key - 1)
  if (column < wide - 1) next.push(key + 1)
  if (key >= wide) next.push(key - wide)
  if (key < wide * (grid.length - 1)) next.push(key + wide)
  return next
}

/** The nearest cell with air in it: a hero on a slope has its middle in the ground. */
const openNear = (grid: Grid, spot: Spot): number => {
  const seen = new Set([keyAt(grid, spot)])
  for (const key of seen) {
    if (isOpen(grid, key)) return key
    for (const next of around(grid, key)) seen.add(next)
  }
  throw new Error("There is no air in this room")
}

/** How many cells each is away from the target, through the air. */
const fieldTo = (grid: Grid, target: number): Field => {
  const steps = new Uint16Array(grid.length * grid[0].length).fill(FAR)
  const open = [target]
  steps[target] = 0
  // Not `for of`, as this goes on for thousands of cells.
  for (let i = 0; i < open.length; i += 1) {
    for (const next of around(grid, open[i])) {
      if (steps[next] !== FAR || !isOpen(grid, next)) continue
      steps[next] = steps[open[i]] + 1
      open.push(next)
    }
  }
  return { target, steps }
}

const fieldFor = (grid: Grid, from: number, to: Spot): Field => {
  const target = openNear(grid, to)
  const last = known.get(grid)
  // A wall may have come down since, or a gate.
  if (last?.target === target && last.steps[from] !== FAR) return last
  const field = fieldTo(grid, target)
  known.set(grid, field)
  return field
}

/** Whether something as wide as this gets straight from one place to the other. */
export const isWayFree = (
  grid: Grid,
  from: Spot,
  to: Spot,
  half = BAT_HALF,
): boolean => {
  const [x, y] = [to.x - from.x, to.y - from.y]
  const count = Math.ceil(Math.hypot(x, y) / (CELL / 3))
  for (let i = 0; i <= count; i += 1) {
    const part = count === 0 ? 0 : i / count
    for (const aside of [-half, half]) {
      for (const up of [-half, half]) {
        const at = { x: from.x + x * part + aside, y: from.y + y * part + up }
        if (isStoneAt(grid, at.x, at.y)) return false
      }
    }
  }
  return true
}

/** So many cells ahead it looks whether it can go there straight. */
const LOOKS_AHEAD = 7

/** Where to fly now, to get to a place, and how far all of the way is. */
export const wayThrough = (
  grid: Grid,
  from: Spot,
  to: Spot,
): Readonly<{ next: Spot; far: number }> => {
  const here = openNear(grid, from)
  const { target, steps } = fieldFor(grid, here, to)
  const left = steps[here]
  // No way: it stays, until there is one.
  if (left === FAR) return { next: from, far: Infinity }
  const isToSelf = isOpen(grid, keyAt(grid, to))
  if (here === target && isToSelf) {
    return { next: to, far: Math.hypot(to.x - from.x, to.y - from.y) }
  }
  let next = middleOf(grid, here)
  let at = here
  for (let i = 0; i < LOOKS_AHEAD && at !== target; i += 1) {
    const now = at
    const step = around(grid, now).find((one) => steps[one] === steps[now] - 1)
    if (step === undefined) break
    at = step
    const spot = middleOf(grid, at)
    if (isWayFree(grid, from, spot)) next = spot
  }
  return { next, far: left * CELL }
}

/**
 * The place in a room that is the farthest from another, by the way through the air, or
 * one that is as many cells from it as this.
 */
export const farthestFrom = (grid: Grid, spot: Spot, most = Infinity): Spot => {
  const target = openNear(grid, spot)
  const { steps } = fieldTo(grid, target)
  let best = target
  steps.forEach((far, key) => {
    if (far !== FAR && far <= most && far > steps[best]) best = key
  })
  return middleOf(grid, best)
}

/** Whether a body fits here, with all that it is wide and high. */
export const hasRoomFor = (
  grid: Grid,
  { x, y, width, height }: Pick<Body, "x" | "y" | "width" | "height">,
): boolean => {
  for (let up = 1; up < height + CELL / 2; up += CELL / 2) {
    for (let aside = 0; aside < width + CELL / 2; aside += CELL / 2) {
      const at = {
        x: x - width / 2 + Math.min(aside, width),
        y: y - Math.min(up, height - 1),
      }
      if (isStoneAt(grid, at.x, at.y)) return false
    }
  }
  return (
    cellAt(grid, Math.floor(x / CELL), Math.floor((y - 1) / CELL)) !== "solid"
  )
}
