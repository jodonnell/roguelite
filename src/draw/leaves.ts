import { Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { GONE_STEPS, type Leaf } from "@/src/sim/leaves"
import type { Run } from "@/src/sim/state"
import { INK } from "./look"

type LeavesView = Readonly<{
  view: Graphics
  draw: (run: Run, alpha: number) => void
}>

/** For this long before it holds again, a leaf is seen to come back. */
const COMING_STEPS = 30
const THICK = 15
const PAPER = "#fffaf0"
const EDGE = "#d96a5b"
/** How far it hangs down in the middle, just before it tears. */
const SAG = 16

const drawPage = (g: Graphics, leaf: Leaf, steps: number) => {
  const isGiving = leaf.state === "giving"
  const tremble = isGiving ? Math.sin(steps * 2.4) * 2.5 : 0
  const sag = isGiving ? Math.min(SAG, steps * 0.5) : 0
  const left = leaf.column * CELL + 3
  const right = (leaf.column + leaf.length) * CELL - 3
  const middle = (left + right) / 2 + tremble
  const y = leaf.row * CELL + tremble / 2
  // A page seen from its edge, with both of its corners curled up.
  g.moveTo(left - 5, y - 9)
    .quadraticCurveTo(left + 4, y + 2, left + 20, y)
    .quadraticCurveTo(middle, y + sag * 2, right - 20, y)
    .quadraticCurveTo(right - 4, y + 2, right + 5, y - 9)
    .lineTo(right - 2, y + THICK)
    .quadraticCurveTo(middle, y + THICK + sag * 2, left + 2, y + THICK)
    .closePath()
    .fill(PAPER)
    .stroke({ color: INK, width: 5, join: "round" })
  // Stitches along the fold tell it from a platform that holds.
  for (let x = left + 26; x < right - 20; x += 24) {
    const part = (x - left) / (right - left)
    const down = sag * 4 * part * (1 - part)
    g.moveTo(x, y + 8 + down)
      .lineTo(x + 11, y + 8 + down)
      .stroke({ color: EDGE, width: 5 })
  }
}

/** The outline of a leaf that is about to be there, from its middle out. */
const drawComing = (g: Graphics, leaf: Leaf, part: number) => {
  const half = (leaf.length * CELL * part) / 2
  const middle = (leaf.column + leaf.length / 2) * CELL
  g.roundRect(middle - half, leaf.row * CELL, half * 2, THICK, 5)
    .fill({ color: PAPER, alpha: part * 0.6 })
    .stroke({ color: INK, width: 3, alpha: part })
}

/** The leaves that are there now. The room is drawn once, but these change. */
export const createLeavesView = (): LeavesView => {
  const view = new Graphics()
  return {
    view,
    draw(run, alpha) {
      view.clear()
      for (const leaf of run.rooms[run.at].leaves) {
        const steps = leaf.steps + (run.freeze > 0 ? 0 : alpha)
        if (leaf.state !== "gone") {
          drawPage(view, leaf, steps)
          continue
        }
        const part = 1 - (GONE_STEPS - steps) / COMING_STEPS
        if (part > 0) drawComing(view, leaf, Math.min(1, part))
      }
    },
  }
}
