import { BELL_PANES, CELL, cells, placeInBell } from "../pages/plates/belfry"

/** The place of one of the guild in the bell. */
export type Slot = Readonly<{
  /** Where it stands, and how many panes wide that is. */
  x: number
  y: number
  size: number
  /** All panes that are lit for it. Together they are the whole bell. */
  panes: readonly number[]
}>

/** Squares of panes, so many wide. At the edge of the bell a few may be missing. */
const blocksOf = (size: number): readonly (readonly number[])[] => {
  const blocks = new Map<string, number[]>()
  cells.forEach(({ side, column, row }, pane) => {
    const key = [side, Math.floor(column / size), Math.floor(row / size)].join()
    blocks.set(key, [...(blocks.get(key) ?? []), pane])
  })
  const enough = size * size * 0.7
  const whole = [...blocks.values()].filter(({ length }) => length >= enough)
  // Large ones stand around the middle. Small ones fill it from below, as a bell is cast.
  return size > 1
    ? whole.toSorted((a, b) => cells[a[0]].column - cells[b[0]].column)
    : whole
}

/**
 * Those who have a place in it. If there are too many, the eldest go without, but never
 * those who are told of.
 */
export const inBell = <One>(ringers: readonly One[], told: readonly One[]) => {
  let without = Math.max(0, ringers.length - BELL_PANES)
  return ringers.filter((one) => {
    if (without === 0 || told.includes(one)) return true
    without -= 1
    return false
  })
}

const SIZES = [4, 3, 2, 1] as const

/**
 * Who of so many is where in the bell. The fewer there are, the larger each of them is.
 * More than it has panes for don't fit.
 */
export const slotsFor = (count: number): readonly Slot[] => {
  const shown = Math.min(count, BELL_PANES)
  const size = SIZES.find((one) => blocksOf(one).length >= shown) ?? 1
  const chosen = blocksOf(size).slice(0, shown)
  const middles = chosen.map((panes) => {
    const all = panes.map(placeInBell)
    const xs = all.map(({ x }) => x)
    return {
      x: (Math.min(...xs) + Math.max(...xs)) / 2,
      y: Math.max(...all.map(({ y }) => y)),
    }
  })
  const lots: number[][] = chosen.map(() => [])
  for (let pane = 0; pane < BELL_PANES && shown > 0; pane += 1) {
    const at = placeInBell(pane)
    const own = chosen.findIndex((panes) => panes.includes(pane))
    const up = ((size - 1) * CELL.height) / 2
    const far = middles.map(({ x, y }) => Math.hypot(at.x - x, at.y - y + up))
    lots[own >= 0 ? own : far.indexOf(Math.min(...far))].push(pane)
  }
  return middles.map((middle, i) => ({ ...middle, size, panes: lots[i] }))
}
