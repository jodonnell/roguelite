import type { Graphics } from "pixi.js"
import {
  AIMED_STEPS,
  drawnOf,
  LINE,
  middleOfCircle,
  pointAt,
  STRIKE_STEPS,
  SWEEP_STEPS,
} from "@/src/sim/foes/circumspect"
import type { Foe } from "@/src/sim/foes/foe"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import { INK } from "../look"
import { DANGER, type Ground } from "./ground"

const FULL = 2 * Math.PI
const CREAM = "#fff0c0"
/** How long a pane of the line is. */
const PANE = 58
/** The line thins out before it is gone. */
const FADES = 26

/** A part of its circle, from one place on it to another. */
const arc = (paint: Graphics, foe: Foe, from: number, to: number) => {
  const { x, y } = middleOfCircle(foe)
  const start = pointAt(foe, from)
  const angle = (at: number) => foe.aimY + foe.facing * at * FULL
  return paint
    .moveTo(start.x, start.y)
    .arc(x, y, foe.aimX, angle(from), angle(to), foe.facing < 0)
}

const drawPencil = (paint: Graphics, foe: Foe, around: number) => {
  const { x, y } = pointAt(foe, around)
  const lean = foe.facing * 0.5
  const at = (along: number, aside: number) => [
    x + Math.sin(lean) * along + Math.cos(lean) * aside,
    y - Math.cos(lean) * along + Math.sin(lean) * aside,
  ]
  const shape = (...points: (readonly [number, number])[]) =>
    points.flatMap(([along, aside]) => at(along, aside))
  const lead = { color: INK, width: 5, join: "round" } as const
  paint
    .poly(shape([18, -9], [72, -9], [72, 9], [18, 9]))
    .fill("#f2ae3a")
    .stroke(lead)
  paint
    .poly(shape([0, 0], [20, -9], [20, 9]))
    .fill(CREAM)
    .stroke(lead)
  paint
    .poly(shape([70, -9], [84, -8], [84, 8], [70, 9]))
    .fill("#b46ac8")
    .stroke(lead)
}

/** The panes of the line that are there by now. In stone there is none of it. */
const panesOf = (foe: Foe, grid: Grid, panes: number, drawn: number) =>
  Array.from({ length: Math.ceil(panes * drawn) }, (_, i) => {
    return [i / panes, Math.min(drawn, (i + 1) / panes)] as const
  }).filter(([from, to]) => {
    const [a, b] = [pointAt(foe, from), pointAt(foe, to)]
    return !isStoneAt(grid, a.x, a.y) || !isStoneAt(grid, b.x, b.y)
  })

/** The circle that it takes measure for, and draws. */
export const circumspect = (): Ground => ({
  draw(foe, { paint, grid, time, alpha }) {
    const { mood, moodSteps, aimX } = foe
    if (mood !== "windup" && mood !== "strike") return
    const panes = Math.round((aimX * FULL) / PANE)
    if (mood === "windup") {
      const isSet = moodSteps > AIMED_STEPS
      const pulse = 0.65 + 0.3 * Math.sin(time * 0.35)
      const seen = isSet ? pulse : Math.min(0.5, moodSteps / 30)
      for (let i = 0; i < panes; i += 1) {
        const { x, y } = pointAt(foe, (i + 0.5) / panes)
        if (isStoneAt(grid, x, y)) continue
        arc(paint, foe, (i + 0.2) / panes, (i + 0.8) / panes)
        paint.stroke({ color: INK, width: isSet ? 15 : 9, alpha: seen })
        arc(paint, foe, (i + 0.22) / panes, (i + 0.78) / panes)
        paint.stroke({ color: DANGER, width: isSet ? 9 : 4, alpha: seen })
      }
      return
    }
    const steps = moodSteps - 1 + alpha
    const drawn = drawnOf(steps)
    if (drawn <= 0) return
    const left = Math.min(1, (STRIKE_STEPS - steps) / FADES)
    const width = LINE * (0.35 + 0.65 * left)
    const layers = [
      { color: DANGER, width: width + 22, alpha: 0.2 * left },
      { color: INK, width: width + 7 },
      { color: DANGER, width },
      { color: CREAM, width: width * 0.26, alpha: 0.9 },
    ]
    const bits = panesOf(foe, grid, panes, drawn)
    for (const layer of layers) {
      for (const [from, to] of bits) {
        arc(paint, foe, from, to)
        paint.stroke(layer)
      }
    }
    // Lead between the panes, across the line.
    const middle = middleOfCircle(foe)
    for (const at of bits.flat()) {
      const { x, y } = pointAt(foe, at)
      const [awayX, awayY] = [(x - middle.x) / aimX, (y - middle.y) / aimX]
      const half = width / 2 + 2
      paint
        .moveTo(x - awayX * half, y - awayY * half)
        .lineTo(x + awayX * half, y + awayY * half)
        .stroke({ color: INK, width: 4 })
    }
    if (moodSteps <= SWEEP_STEPS) drawPencil(paint, foe, drawn)
  },
})
