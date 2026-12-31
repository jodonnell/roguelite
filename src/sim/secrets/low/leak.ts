import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { shuffled, spotsIn } from "@/src/sim/secrets/places"
import { put } from "@/src/sim/secrets/secret"
import type { LowSecret } from "./low"

/** How far the pail is from where it drips, in cells. */
const NEAREST = 4
const FARTHEST = 8
/** From how high it drips. */
const LOWEST = 4
const HIGHEST = 15

/** How many cells of air there are over a floor, or 0 if it drips from nowhere. */
const airOver = (grid: Grid, column: number, row: number) => {
  let air = 0
  while (row - air - 1 >= 0 && cellAt(grid, column, row - air - 1) === "empty")
    air += 1
  return row - air - 1 >= 0 && air >= LOWEST && air <= HIGHEST ? air : 0
}

export const leak: LowSecret = {
  sign: "It drips from the ceiling, right beside a pail that stands there dry.",
  answer: "Strike the pail along the floor until it stands under the drip.",
  lay(site) {
    const { run, keeper, rooms } = site
    for (const room of rooms) {
      const { grid } = run.rooms[room]
      const spots = spotsIn(run, room, { aside: 1, over: 2 })
      const free = new Set(spots.map(({ x, y }) => `${x},${y}`))
      for (const { x, y } of shuffled(keeper, spots)) {
        const length = airOver(grid, Math.floor(x / CELL), y / CELL)
        if (length === 0) continue
        const way = [1, -1].find((side) =>
          Array.from(
            { length: NEAREST + 1 },
            (_, i) => `${x + side * i * CELL},${y}`,
          ).every((key) => free.has(key)),
        )
        if (!way) continue
        let away = NEAREST
        while (
          away < FARTHEST &&
          free.has(`${x + way * (away + 1) * CELL},${y}`)
        )
          away += 1
        put(site, room, "leak", { x, y }, { length })
        put(site, room, "pail", { x: x + way * away * CELL, y })
        return true
      }
    }
    return false
  },
}
