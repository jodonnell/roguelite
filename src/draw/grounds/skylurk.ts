import type { Graphics } from "pixi.js"
import { beamOf, floorUnderIt } from "@/src/sim/foes/skylurk"
import { ceilingAbove } from "@/src/sim/grid"
import { mix, placeOf } from "../between"
import { INK } from "../look"
import type { Ground } from "./ground"

const CORD = ["#e8d09c", "#a87848"]
const BRASS = "#e39a35"
/** Where its cords are tied to it, from its middle and from its top. */
const EYELET = { x: 47, y: 14 }
const LIGHT = "#9fd4ff"
const LIGHTER = "#e2f4ff"
const DOWN = ["#ffffff", "#bfe8ff", "#ffe9b0"]
const FEATHERS = 13
const PANES = 4

type Place = Readonly<{ x: number; y: number }>

const drawCord = (g: Graphics, from: Place, to: Place) => {
  g.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({ color: INK, width: 10 })
  const count = Math.max(1, Math.round((to.y - from.y) / 16))
  for (let i = 0; i < count; i += 1) {
    g.moveTo(mix(from.x, to.x, i / count), mix(from.y, to.y, i / count))
      .lineTo(
        mix(from.x, to.x, (i + 1) / count),
        mix(from.y, to.y, (i + 1) / count),
      )
      .stroke({ color: CORD[i % 2], width: 4.5 })
  }
  g.circle(from.x, from.y + 3, 10)
    .fill(BRASS)
    .stroke({ color: INK, width: 4 })
}

/** A small feather that has forgotten which way is down. */
const drawFeather = (
  g: Graphics,
  x: number,
  y: number,
  turn: number,
  i: number,
) => {
  const [a, b] = [Math.cos(turn), Math.sin(turn)]
  const at = (along: number, aside: number) => [
    x + a * along - b * aside,
    y + b * along + a * aside,
  ]
  const size = 13 + (i % 3) * 4
  g.poly([
    ...at(-size, 0),
    ...at(0, size * 0.42),
    ...at(size, 0),
    ...at(0, -size * 0.42),
  ])
    .fill({ color: DOWN[i % 3], alpha: 0.95 })
    .stroke({ color: INK, width: 2 })
}

/** The cords that it hangs by, and the light that falls out of it. */
export const skylurk = (): Ground => ({
  draw(foe, { paint, grid, time, alpha }) {
    if (foe.reign) return
    const { x, y } = placeOf(foe, alpha)
    const top = y - foe.height
    for (const way of [-1, 1]) {
      const hook = { x: x + way * EYELET.x, y: 0 }
      hook.y = ceilingAbove(grid, hook.x, top)
      drawCord(paint, hook, { x: x + way * EYELET.x, y: top + EYELET.y })
    }
    const beam = beamOf(foe)
    if (!beam) return
    const { open, lift, half } = beam
    const from = y - foe.height / 2
    const floor = floorUnderIt(grid, foe)
    // Panes of light side by side, the brightest in the middle.
    const narrow = half * 0.66
    for (let i = 0; i < PANES; i += 1) {
      const [l, r] = [i, i + 1].map((at) => (at / PANES) * 2 - 1)
      const inner = i > 0 && i < PANES - 1
      const pulse = 0.04 * Math.sin(time * 0.12 + i * 1.7)
      paint
        .poly([
          x + l * narrow,
          from,
          x + r * narrow,
          from,
          x + r * half,
          floor,
          x + l * half,
          floor,
        ])
        .fill({
          color: inner ? LIGHTER : LIGHT,
          alpha: open * ((inner ? 0.42 : 0.28) + pulse),
        })
    }
    for (const way of [-1, 1]) {
      paint
        .moveTo(x + way * narrow, from)
        .lineTo(x + way * half, floor)
        .stroke({ color: LIGHTER, width: 4, alpha: open * 0.9 })
    }
    paint
      .ellipse(x, floor - 2, half, 7)
      .fill({ color: LIGHTER, alpha: open * 0.55 })
    if (lift === 0) return
    // All that is light goes up in it, the faster the longer it lasts.
    const height = floor - from
    for (let i = 0; i < FEATHERS; i += 1) {
      const speed = 3.4 + (i % 4) * 1.1
      const gone = (i * 173 + (foe.moodSteps + alpha) * speed) % height
      const part = gone / height
      const wide = mix(half, narrow, part) * 0.82
      const aside = Math.sin(i * 2.4 + time * 0.05) * wide
      drawFeather(paint, x + aside, floor - gone, i + time * 0.07, i)
    }
  },
})
