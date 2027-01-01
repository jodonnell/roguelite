import { line } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A penny in the air, with a clover on it, and two more glints. */
export const luckyPenny = emblem((cut) => {
  cut(ellipse(0, 0, 41, 41, 28), {
    colors: ["#e8984a", "#f6b468", "#d47e36"],
    light: 1,
    cut: fan(0, 0, 11),
    strokes: Array.from({ length: 22 }, (_, i) => (i / 22) * Math.PI * 2).map(
      (turn) =>
        line(
          [
            Math.cos(turn) * 34,
            Math.sin(turn) * 34,
            Math.cos(turn) * 39,
            Math.sin(turn) * 39,
          ],
          2.4,
          { paint: "#7a3a1e" },
        ),
    ),
  })
  cut(ellipse(0, 0, 30, 30, 24), { colors: ["#ffd29a"], light: 1.15 })
  cut([-3, 2, 3, 2, 10, 24, 4, 25], {
    colors: ["#2f8a4a"],
    strokes: [line([1, 6, 6, 22], 2, { paint: "#b4f0a0" })],
    light: 0.9,
    lead: 3,
  })
  for (const [x, y] of [
    [-10, -9],
    [10, -9],
    [-10, 9],
    [10, 9],
  ]) {
    cut(ellipse(x, y, 10, 10, 12), {
      colors: ["#4ab860", "#7ade7e"],
      strokes: [
        line([x * 0.45, y * 0.45, x * 1.5, y * 1.5], 2.6, { paint: "#1e5a34" }),
        line([x + 1, y - 6, x + 6, y - 2], 2.6, { paint: "#e4ffd0" }),
      ],
      light: 1.05,
      lead: 3.4,
    })
  }
})
