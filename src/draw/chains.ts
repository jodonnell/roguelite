import { Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { INK } from "./look"

type ChainsView = Readonly<{
  view: Graphics
  draw: (run: Run, alpha: number) => void
}>

const LINK = 22

/** Shows on the floor where a clonk is about to land, or is landing. */
const drawTarget = (
  g: Graphics,
  { x, y, width, mood, moodSteps }: Foe,
  grid: Grid,
) => {
  if (mood !== "windup" && mood !== "strike") return
  const column = Math.floor(x / CELL)
  let row = Math.floor(y / CELL)
  while (row < grid.length - 1 && cellAt(grid, column, row) !== "solid") {
    row += 1
  }
  const floor = row * CELL
  const part = mood === "strike" ? 1 : Math.min(1, moodSteps / 20)
  g.rect(x - width / 2, y, width, floor - y).fill({
    color: "#ff4b2e",
    alpha: 0.16 * part,
  })
  g.ellipse(x, floor + 2, (width / 2 + 10) * part, 11)
    .fill("#ff4b2e")
    .stroke({ color: "#ffffff", width: 4 })
}

/**
 * The chains that clonks hang from, and where they will land. All of it is behind
 * the foes.
 */
export const createChainsView = (): ChainsView => {
  const view = new Graphics()
  return {
    view,
    draw(run, alpha) {
      const { foes, grid } = run.rooms[run.at]
      view.clear()
      for (const foe of foes) {
        if (foe.kind !== "clonk") continue
        const { x, y } = placeOf(foe, alpha)
        drawTarget(view, foe, grid)
        const from = y - foe.height
        const column = Math.floor(x / CELL)
        let row = Math.floor(from / CELL)
        while (row > 0 && cellAt(grid, column, row) !== "solid") row -= 1
        const top = (row + 1) * CELL
        // The links hang from the foe, so that they are seen to be let out.
        for (let at = from - LINK / 2, i = 0; at > top; at -= LINK, i += 1) {
          const wide = i % 2 === 0 ? 7 : 3
          for (const [color, width] of [
            [INK, 9],
            ["#d9ab59", 4],
          ] as const) {
            view.ellipse(x, at, wide, LINK / 2 + 2).stroke({ color, width })
          }
        }
      }
    },
  }
}
