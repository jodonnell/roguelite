import { Graphics } from "pixi.js"
import { CELL, cellAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { INK } from "./look"

type ChainsView = Readonly<{
  view: Graphics
  draw: (run: Run, alpha: number) => void
}>

const LINK = 22

/** The chains that clonks hang from. They are drawn behind all foes. */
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
