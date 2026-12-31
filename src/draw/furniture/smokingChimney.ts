import { Container } from "pixi.js"
import { RING, RING_STEPS, ringsOf } from "@/src/sim/furniture/smokingChimney"
import { line } from "../glass/brush"
import { fan } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import type { FurnitureLook } from "./figure"

const A = RING.width / 2
const B = RING.height / 2
/** The same points, the last of them first. */
const backwards = (points: readonly number[]) =>
  points.flatMap((_, i) => {
    const at = points.length - 1 - i
    return i % 2 ? [] : [points[at - 1], points[at]]
  })

/** The far side of a ring goes behind whoever sits on it, and the near one before. */
const far: Glass = [
  {
    points: [
      ...ellipse(0, B, A, B, 40).slice(40, 80),
      ...backwards(ellipse(0, B, A - 25, B - 12, 40).slice(40, 80)),
    ],
    colors: ["#9aa0d8", "#a8aee2", "#8c92cc"],
    isSharp: true,
    light: 0.8,
    outer: 4,
    inner: 2,
    cut: fan(0, B, 14),
    painted: { deep: "#4c4a90", high: "#eef0ff", round: 7 },
  },
]
const near: Glass = [
  {
    points: [
      ...ellipse(0, B, A, B + 5, 40).slice(0, 42),
      ...backwards(ellipse(0, B, A - 25, B - 13, 40).slice(0, 42)),
    ],
    colors: ["#dfe2ff", "#cfd4fa", "#eef0ff"],
    isSharp: true,
    light: 1.02,
    outer: 4.6,
    inner: 2,
    cut: fan(0, B, 14),
    painted: {
      deep: "#7476c0",
      high: "#ffffff",
      round: 8,
      strokes: [line([-A + 12, B + 6, 0, B * 2 - 2, A - 12, B + 6], 3)],
    },
  },
]
const COMES = 34
const FADES = 50

/** Rings of smoke that are thick enough to sit on. */
export const smokingChimney: FurnitureLook = {
  glasses: [far, near],
  create(piece) {
    const rings = ringsOf(piece).map(() => ({
      back: createPart(far).view,
      front: createPart(near).view,
    }))
    const view = new Container({ children: rings.map(({ back }) => back) })
    const front = new Container({ children: rings.map((one) => one.front) })
    return {
      view,
      front,
      draw(_, alpha) {
        const now = ringsOf({ ...piece, steps: piece.steps + alpha - 1 })
        now.forEach(({ age, x, y }, i) => {
          const size =
            Math.min(1, 0.4 + (0.6 * age) / COMES) +
            Math.max(0, age - RING_STEPS) / 90
          const seen = Math.min(
            1,
            age / 12,
            Math.max(0, 1 - (age - RING_STEPS) / FADES),
          )
          for (const part of [rings[i].back, rings[i].front]) {
            part.position.set(x, y)
            part.scale.set(size, size * (1 + Math.sin(age / 11) * 0.05))
            part.visible = seen > 0
            part.alpha = seen
          }
        })
      },
    }
  },
}
