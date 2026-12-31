import { CELL } from "@/src/sim/grid"
import type { Cells, Stretch } from "./cells"
import { scatter } from "./noise"

/*
 * What holds the platforms of a room: none hangs in the air. Here it is only
 * planned, and `decks.ts` cuts it.
 */

export type Footing = Stretch &
  Readonly<{
    /**
     * Between two stones, on arms from the wall, on something that stands below
     * it, on pillars with arches, or on ropes from what is above.
     */
    hold: "span" | "arms" | "stand" | "pillars" | "ropes"
    /** Where it is held: it goes from the platform to there, up or down. */
    anchors: readonly Readonly<{ x: number; y: number }>[]
    /** In columns. */
    length: number
    /** The same for all that look alike, so that pairs stay pairs. */
    key: number
  }>

/** Something that stands is no higher than this, in cells. */
const MOST_STAND = 4
/** Longer than this it needs more than two pillars. */
const PILLAR_COLUMNS = 6
/** Arms from the wall reach so far. */
const MOST_ARM = 4
/** How far from its ends a platform is held. */
export const HOLD_INSET = 26

export const planFootings = (cells: Cells, seed: number): Footing[] => {
  const { at, isSolid, isStone, edgeAt, stretches, rows } = cells
  const isFooting = (column: number, row: number) =>
    isStone(column, row) || at(column, row) === "platform"
  /** The first row below that something can stand on, unless it would hurt. */
  const floorBelow = (column: number, row: number) => {
    let below = row + 1
    while (below < rows && at(column, below) === "empty") below += 1
    return isFooting(column, below) ? below : null
  }
  const ceilingAbove = (column: number, row: number) => {
    let above = row - 1
    while (above >= 0 && at(column, above) === "empty") above -= 1
    return isFooting(column, above) ? above : null
  }

  return stretches((column, row) => at(column, row) === "platform").map(
    ({ from, to, row }) => {
      const length = to - from
      const key = row * 37 + length
      const chance = scatter(key, seed)
      const base = { from, to, row, length, key }
      const y = row * CELL
      const left = isSolid(from - 1, row)
      const right = isSolid(to, row)
      if (left && right) {
        const anchors = [from, to].map((column) => ({ x: column * CELL, y }))
        return { ...base, hold: "span", anchors }
      }
      if ((left || right) && length <= MOST_ARM) {
        const x = (left ? from : to) * CELL
        return { ...base, hold: "arms", anchors: [{ x, y }] }
      }

      const count = Math.max(2, Math.ceil(length / PILLAR_COLUMNS) + 1)
      const places = Array.from({ length: count }, (_, i) => {
        const first = from * CELL + HOLD_INSET
        const last = to * CELL - HOLD_INSET
        return first + ((last - first) * i) / (count - 1)
      })
      const below = places.flatMap((x) => {
        const floor = floorBelow(Math.floor(x / CELL), row)
        return floor === null ? [] : [{ x, y: edgeAt(x, floor, true) }]
      })
      const above = [places[0], places[count - 1]].flatMap((x) => {
        const ceiling = ceilingAbove(Math.floor(x / CELL), row)
        if (ceiling === null) return []
        // Ropes are tied to the underside of a platform, and not to its top.
        const isTied = !isStone(Math.floor(x / CELL), ceiling)
        const y = isTied ? ceiling * CELL + 34 : edgeAt(x, ceiling, false)
        return [{ x, y }]
      })
      const canStand = below.length === count
      const isEven = canStand && below.every((one) => one.y === below[0].y)
      const high = canStand ? (below[0].y - y) / CELL : Infinity
      const canHang = above.length === 2

      if (isEven && high <= 2) return { ...base, hold: "stand", anchors: below }
      const prefersFloor = !canHang || chance < (length > 7 ? 0.95 : 0.52)
      if (canStand && prefersFloor) {
        const isStand = isEven && high <= MOST_STAND && length <= 7
        return { ...base, hold: isStand ? "stand" : "pillars", anchors: below }
      }
      // Over spikes on one side only: what can stand does, and the rest hangs.
      return { ...base, hold: "ropes", anchors: canHang ? above : below }
    },
  )
}
