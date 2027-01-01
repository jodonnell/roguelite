import { Container, Graphics } from "pixi.js"
import { DANGER } from "../danger/hot"
import { SCALE, type ShotView, shotGlass } from "./shotView"
import { line, ring, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { INK } from "../look"

const HIDE = "#3a4cc8"
const BRASS = "#f0b440"

const corner = (x: number, y: number): Shape => ({
  points: [x, y, x - Math.sign(x) * 18, y, x, y - Math.sign(y) * 18],
  colors: [BRASS],
  isSharp: true,
  light: 1.3,
  outer: 3,
  painted: { deep: "#8a3a2a", high: "#fff4b0", round: 5 },
})

/** A dictionary of what shouldn't be said. It falls flat on its cover. */
const tome: Glass = [
  {
    points: [-48, 14, 50, 14, 46, 28, 50, 48, -48, 48],
    colors: ["#fff0cc"],
    isSharp: true,
    light: 1.3,
    outer: 4.5,
    painted: {
      deep: "#a070a0",
      high: "#fffdf0",
      round: 7,
      strokes: [22, 29, 36, 42].map((y) =>
        line([-42, y, 0, y + 1, 44, y], 1.8, { strength: 0.5 }),
      ),
    },
  },
  {
    points: [-52, -46, 52, -46, 54, 16, -52, 16, -57, -14],
    colors: [HIDE],
    isSharp: true,
    light: 1.3,
    outer: 5.5,
    painted: {
      deep: "#1c0c5c",
      high: "#a0c4ff",
      round: 14,
      hatch: 0.08,
      strokes: [
        wash([-44, -40, -46, -14, -44, 10], 10, 0.5),
        line(ring(4, -16, 23, 21), 2.6, { paint: "#ffd878", width: [2.6] }),
        // A finger on two lips.
        line([-8, -10, 4, -13, 16, -10, 4, -6, -8, -10], 3, {
          paint: "#ffe9a8",
          width: [3],
        }),
        line([4, -2, 4, -16, 4, -28], 6, { paint: "#ffe9a8", width: [6] }),
      ],
    },
  },
  corner(50, -44),
  corner(50, 14),
]

export const tomeGlass = [tome]

const TREMBLES = 14

/** It hangs there with a red place under it, and then it comes down. */
export const tomeShot = (glow: string): ShotView => {
  const book = shotGlass(tome, glow)
  const mark = new Graphics()
  const view = new Container({ children: [mark, book] })
  return {
    view,
    draw(shot, age) {
      const { waits = 0, landsAt = shot.y, y, height, width } = shot
      const left = waits - age
      const come = Math.min(1, age / 8)
      const isFalling = left <= 0
      // It is looked up first, and then it can't be held any longer.
      const shake =
        !isFalling && left < TREMBLES ? Math.sin(age * 2.2) * 0.07 : 0
      book.rotation = (1 - come) * -0.7 + shake
      book.scale.set(
        SCALE * come * (isFalling ? 0.94 : 1),
        SCALE * come * (isFalling ? 1.1 : 1),
      )
      mark.clear()
      const floor = landsAt - (y - height / 2)
      const half = (width / 2) * (0.5 + 0.5 * come)
      const pulse = 0.6 + 0.35 * Math.sin(age * 0.5)
      for (let i = 0; i < 3; i += 1) {
        const at = -half + (i * 2 * half) / 3
        mark
          .rect(at, floor - 9, (2 * half) / 3, 11)
          .fill({ color: DANGER, alpha: isFalling ? 0.95 : pulse })
          .stroke({ color: INK, width: 3.5 })
      }
      // Dust that the way down is already shaking off.
      if (isFalling) {
        for (const x of [-0.7, 0, 0.7]) {
          mark
            .moveTo(x * half, -height / 2 - 4)
            .lineTo(x * half, -height / 2 - 40)
            .stroke({ color: "#fff2cc", width: 4, alpha: 0.6, cap: "round" })
        }
      }
    },
  }
}
