import { Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { pivotOf, rodOf, SWING } from "@/src/sim/foes/moonbob"
import type { Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { INK } from "./look"

type PendulumsView = Readonly<{
  view: Graphics
  draw: (run: Run, alpha: number) => void
}>

/** The rod's angles are from straight down. Pixi's are from the right. */
const DOWN = Math.PI / 2

const drawPendulum = (g: Graphics, foe: Foe, grid: Grid, alpha: number) => {
  const { x, y } = pivotOf(foe, grid)
  const rod = rodOf(foe, { x, y })
  const arc = (reach: number) => {
    const from = DOWN - SWING
    g.moveTo(x + Math.cos(from) * reach, y + Math.sin(from) * reach)
    return g.arc(x, y, reach, from, DOWN + SWING)
  }
  if (foe.mood === "windup" || foe.mood === "strike") {
    // All of the way that it is going to take, there before it goes.
    const isStriking = foe.mood === "strike"
    const shown = isStriking ? 0.5 : Math.min(1, foe.moodSteps / 24)
    const wide = foe.width
    arc(rod).stroke({ color: "#ff4b2e", width: wide, alpha: 0.24 * shown })
    for (const edge of [rod - wide / 2, rod + wide / 2]) {
      arc(edge).stroke({ color: "#ff4b2e", width: 5, alpha: 0.8 * shown })
    }
  }
  const bob = placeOf(foe, alpha)
  const middle = bob.y - foe.height / 2
  for (const [color, width] of [
    [INK, 20],
    ["#d9983f", 10],
    ["#ffe08a", 3],
  ] as const) {
    g.moveTo(x, y).lineTo(bob.x, middle).stroke({ color, width })
  }
  g.circle(x, y + 4, 20)
    .fill("#d9983f")
    .stroke({ color: INK, width: 6 })
  g.circle(x, y + 4, 6).fill(INK)
}

/** The rods that moonbobs hang on, and the way they will take, behind all foes. */
export const createPendulumsView = (): PendulumsView => {
  const view = new Graphics()
  return {
    view,
    draw(run, alpha) {
      const { foes, grid } = run.rooms[run.at]
      view.clear()
      for (const foe of foes) {
        if (foe.kind === "moonbob") drawPendulum(view, foe, grid, alpha)
      }
    },
  }
}
