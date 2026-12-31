import { expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { offerWeapon } from "@/src/sim/stands"
import { waysOverFurniture } from "../bot/ways"
import { newRun } from "../sim/play"

const SEEDS = 40

it(
  "puts a weapon only where a basic jump gets, wherever the last foe fell",
  { timeout: 240_000 },
  () => {
    const outOfReach = new Set<string>()
    const seen = new Set<string>()
    for (let seed = 0; seed < SEEDS; seed += 1) {
      const run = newRun({ seed })
      run.rooms.forEach((room, at) => {
        const { template } = run.castle.rooms[at]
        if (seen.has(template)) return
        seen.add(template)
        const { spots } = waysOverFurniture(run, at)
        room.grid.forEach((cells, row) =>
          cells.forEach((cell, column) => {
            // Each place is the nearest to itself, so the ground is enough.
            if (cell === "empty" || row === 0) return
            if (room.grid[row - 1][column] === "solid") return
            room.stands = []
            run.unfound = ["ladle"]
            const x = (column + 0.5) * CELL
            offerWeapon(run, at, { x, y: row * CELL })
            for (const { x, y } of room.stands) {
              const canGetTo = spots.some(
                (spot) =>
                  Math.abs(spot.y - y) < 1 && Math.abs(spot.x - x) < CELL,
              )
              if (!canGetTo)
                outOfReach.add(`${template} ${x / CELL},${y / CELL}`)
            }
          }),
        )
      })
    }
    if (process.env.SOAK) console.log(`${seen.size} rooms`)
    expect([...outOfReach]).toEqual([])
  },
)
