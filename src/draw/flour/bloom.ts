import { Graphics } from "pixi.js"
import { INK } from "../look"

/** A boom: a rose window that opens, and is gone. */
type Bloom = Readonly<{ x: number; y: number; reach: number; turn: number }> & {
  age: number
}

const LIFE = 27
/** It is nearly open while the blow still holds everything. */
const HEAD_START = 4

/** From the middle out: how far each ring gets, how thick it is, and its panes. */
const RINGS = [
  { to: 0.36, thick: 0.36, late: 0, count: 8, colors: ["#ffffff", "#fff6d8"] },
  { to: 0.7, thick: 0.35, late: 1, count: 12, colors: ["#ffe27a", "#fff0b8"] },
  {
    to: 1,
    thick: 0.31,
    late: 2,
    count: 18,
    colors: ["#ffc46a", "#fff4dc", "#a9d8ff"],
  },
] as const

const easeOut = (part: number) => 1 - (1 - part) ** 3

/** One pane: narrow towards the middle, and round on the outside. */
const petal = (
  { x, y }: Bloom,
  way: number,
  wide: number,
  from: number,
  to: number,
): number[] => {
  const points: number[] = []
  const at = (turn: number, far: number) =>
    points.push(x + Math.cos(turn) * far, y + Math.sin(turn) * far)
  at(way - wide * 0.72, from)
  at(way - wide, from + (to - from) * 0.62)
  at(way - wide * 0.62, to * 0.965)
  at(way, to)
  at(way + wide * 0.62, to * 0.965)
  at(way + wide, from + (to - from) * 0.62)
  at(way + wide * 0.72, from)
  return points
}

export const createBlooms = () => {
  const view = new Graphics()
  let blooms: Bloom[] = []

  const drawOne = (bloom: Bloom, alpha: number) => {
    const age = bloom.age + alpha
    RINGS.toReversed().forEach(({ to, thick, late, count, colors }, i) => {
      const part = Math.min(1, Math.max(0, (age - late) / (LIFE - late)))
      if (part <= 0 || part >= 1) return
      const far =
        bloom.reach * to * (0.5 + 0.5 * easeOut(Math.min(1, part * 3)))
      // Its panes come loose, and get thin before they go.
      const left = 1 - Math.max(0, (part - 0.32) / 0.68) ** 1.2
      const from = Math.max(2, far - bloom.reach * thick * left)
      const wide = (Math.PI / count) * (0.3 + 0.68 * left)
      const turn = bloom.turn + (i % 2 ? 1 : -1) * part * 0.35
      for (let n = 0; n < count; n += 1) {
        const way = turn + (n / count) * Math.PI * 2
        view
          .poly(petal(bloom, way, wide, from, far))
          .fill({ color: colors[n % colors.length], alpha: 0.35 + 0.65 * left })
          .stroke({
            color: INK,
            width: 1 + 3 * left,
            join: "round",
            alpha: Math.min(1, left * 2),
          })
      }
    })
  }

  return {
    view,
    open(x: number, y: number, reach: number) {
      blooms.push({ x, y, reach, turn: Math.random() * 6, age: HEAD_START })
    },
    step() {
      for (const bloom of blooms) bloom.age += 1
      blooms = blooms.filter(({ age }) => age < LIFE)
    },
    draw(alpha: number) {
      view.clear()
      for (const bloom of blooms) drawOne(bloom, alpha)
    },
    clear() {
      blooms = []
    },
  }
}
