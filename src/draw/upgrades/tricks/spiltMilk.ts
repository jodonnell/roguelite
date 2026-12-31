import { Container } from "pixi.js"
import { createPart } from "@/src/draw/glass/part"
import { ellipse } from "@/src/draw/glass/shapes"
import type { Glass } from "@/src/draw/glass/paintPart"
import { INK } from "@/src/draw/look"
import { milkOf, PUDDLE_ASIDE } from "@/src/sim/tricks/bought/spiltMilk"
import type { TrickView } from "./look"

const W = PUDDLE_ASIDE
const MILK = "#fffaf0"

/** It lies on the floor at 0, 0. */
const pool: Glass = [
  {
    points: [
      -W,
      -4,
      -W * 0.7,
      -11,
      -W * 0.2,
      -13,
      W * 0.3,
      -12,
      W * 0.75,
      -10,
      W,
      -3,
      W * 0.7,
      5,
      W * 0.1,
      7,
      -W * 0.6,
      5,
    ],
    colors: [MILK, "#dcecff", "#ffffff"],
    light: 1.4,
    outer: 4.5,
    cut: (x, y) => (x + y * 2 < -22 ? 1 : x + y < 26 ? 0 : 2),
  },
]
/** The little jug that it was in, on its side, with its spout to the pool. */
const jug: Glass = [
  {
    points: ellipse(0, -36, 13, 12, 16),
    colors: ["#5a9ae8"],
    light: 1.1,
    outer: 4,
  },
  {
    points: [
      -34, -20, -28, -32, -8, -34, 8, -26, 22, -30, 30, -14, 22, 0, 6, -2, -12,
      2, -28, -2,
    ],
    colors: ["#7ab8f8", "#f4f8ff", "#5a9ae8"],
    light: 1.2,
    outer: 4.5,
    cut: (x) => (x < -14 ? 0 : x < 4 ? 1 : 2),
  },
]
/** The last of its time it dries up. */
const DRIES = 60
const FALLS = 26

export const createSpiltMilk = (): TrickView => {
  const { view: glass } = createPart(pool)
  const { view: side } = createPart(jug)
  const behind = new Container({ children: [side, glass] })
  return {
    behind,
    draw({ run, alpha, now, over }) {
      const { puddle } = milkOf(run)
      behind.visible = puddle !== null
      if (!puddle) return
      const { from, lasts, x, y } = puddle
      const age = puddle.age + alpha
      const part = Math.min(1, age / FALLS)
      side.alpha = 1
      glass.visible = part >= 1
      side.position.set(
        from.x + (x - 74 - from.x) * part,
        from.y + (y - from.y) * part ** 2 - Math.sin(part * Math.PI) * 120,
      )
      side.rotation = -(1 - part) * 9
      if (part < 1) {
        // Three drops, in an arc.
        for (const [i, size] of [15, 10, 7].entries()) {
          const at = Math.max(0, part - i * 0.09)
          const dropX = from.x + (x - from.x) * at
          const dropY =
            from.y + (y - from.y) * at ** 2 - Math.sin(at * Math.PI) * 90
          over.circle(dropX, dropY, size).fill(MILK)
          over.stroke({ color: INK, width: 4 })
        }
        return
      }
      const grown = Math.min(1, (age - FALLS) / 6 + 0.3)
      const left = Math.min(1, (lasts - age) / DRIES)
      side.alpha = Math.min(1, left * 2)
      glass.position.set(x, y)
      glass.scale.set(grown * (0.35 + 0.65 * left), 1)
      // A glint that says: this is for you.
      const shine = (now % 40) / 40
      const rises = Math.sin(shine * Math.PI)
      over
        .star(x, y - 26 - shine * 22, 4, 11 * rises, 3.5 * rises)
        .fill("#c8f4d8")
    },
  }
}
