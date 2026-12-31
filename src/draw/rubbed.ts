import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { RUBBED_STEPS, type Rubbed, WRITING_STEPS } from "@/src/sim/rubbed"
import type { Run } from "@/src/sim/state"
import { scatter } from "./glass/noise"
import { ICE } from "./glass/edges"
import { INK } from "./look"

/** What is left of paper where something was rubbed out. */
const SMUDGE = ["#0d121a", "#10151f", "#0b1016"]
const STREAK = "#3c4660"
/** From a little over the ledge to the end of its board. */
const TOP = -3
const DEEP = 36
const STREAKS = 3
const APPEARS = 5

const drawCell = (paint: Graphics, { column, row }: Rubbed, there: number) => {
  const left = column * CELL
  const top = row * CELL + TOP
  const key = column * 7 + row * 13
  // As dark as the wall is while there are foes, with a slanting cut in it.
  const slant = 14 + scatter(key, 1) * 28
  const low = (at: number) => top + DEEP + scatter(at, row) * 9
  paint
    .poly([
      left - 1,
      top,
      left + slant + 8,
      top,
      left + slant - 6,
      low(key),
      left - 1,
      low(column),
    ])
    .fill({ color: SMUDGE[key % 3], alpha: there })
  paint
    .poly([
      left + slant + 8,
      top,
      left + CELL + 1,
      top,
      left + CELL + 1,
      low(column + 1),
      left + slant - 6,
      low(key),
    ])
    .fill({ color: SMUDGE[(key + 1) % 3], alpha: there })
  for (let i = 0; i < STREAKS; i += 1) {
    const x = left + 6 + scatter(key, i + 3) * 40
    const y = top + 8 + i * 7
    paint
      .moveTo(x, y + 3)
      .lineTo(x + 9 + scatter(i, key) * 10, y - 2)
      .stroke({ color: STREAK, width: 2.4, alpha: 0.5 * there, cap: "round" })
  }
}

/** The ledge as it was, in dashes, and then written in again from left to right. */
const drawLine = (paint: Graphics, { column, row, steps }: Rubbed) => {
  const left = column * CELL
  const y = row * CELL + 5
  for (const from of [6, 36]) {
    paint
      .moveTo(left + from, y)
      .lineTo(left + from + 17, y)
      .stroke({ color: ICE[0], width: 2.6, alpha: 0.55, cap: "round" })
  }
  const written = 1 - (RUBBED_STEPS - steps) / WRITING_STEPS
  if (written <= 0) return
  const to = left + CELL * Math.min(1, written)
  paint
    .moveTo(left, y)
    .lineTo(to, y)
    .stroke({ color: INK, width: 13 })
    .moveTo(left, y)
    .lineTo(to, y)
    .stroke({ color: ICE[1], width: 7 })
    .circle(to, y, 6)
    .fill("#ffe08a")
}

/** What a Rubric has rubbed out of the ledges of this room. */
export const createRubbedView = () => {
  const paint = new Graphics()
  const view = new Container({ children: [paint] })
  return {
    view,
    draw(run: Run) {
      const { rubbed = [] } = run.rooms[run.at]
      paint.clear()
      for (const one of rubbed)
        drawCell(paint, one, Math.min(1, one.steps / APPEARS))
      for (const one of rubbed) drawLine(paint, one)
    },
  }
}
