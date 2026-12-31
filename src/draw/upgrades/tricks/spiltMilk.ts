import { Container } from "pixi.js"
import { createPart } from "@/src/draw/glass/part"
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
      -3,
      -W * 0.8,
      -12,
      -W * 0.4,
      -10,
      -W * 0.1,
      -18,
      W * 0.35,
      -13,
      W * 0.7,
      -15,
      W,
      -5,
      W * 0.8,
      4,
      W * 0.2,
      3,
      -W * 0.3,
      6,
      -W * 0.8,
      3,
    ],
    colors: [MILK, "#e4f0ff", "#ffffff"],
    light: 1.4,
    outer: 4,
    cut: (x) => Math.floor((x + W) / 38),
  },
]
/** The last of its time it dries up. */
const DRIES = 60
const FALLS = 26

export const createSpiltMilk = (): TrickView => {
  const { view: glass } = createPart(pool)
  const behind = new Container({ children: [glass] })
  return {
    behind,
    draw({ run, alpha, now, over }) {
      const { puddle } = milkOf(run)
      behind.visible = puddle !== null
      if (!puddle) return
      const { from, lasts, x, y } = puddle
      const age = puddle.age + alpha
      const part = Math.min(1, age / FALLS)
      glass.visible = part >= 1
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
