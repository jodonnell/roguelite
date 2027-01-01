import { line, ring, spot } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A moth with its wings spread, and what it has eaten into the cloth. */
export const mothCoat = emblem((cut) => {
  const wings = (side: number) => {
    const at = (points: readonly number[]) =>
      points.map((value, i) => (i % 2 ? value : value * side))
    cut(at([3, 2, 40, 6, 36, 34, 18, 42, 3, 20]), {
      colors: ["#c89a6a", "#e4be8c"],
      strokes: [line(at([12, 32, 24, 30, 35, 22]), 3, { paint: "#7a4a4a" })],
      light: 0.95,
      cut: fan(0, 4, 14),
      isSoft: true,
    })
    cut(at([3, -8, 22, -38, 47, -40, 47, -8, 26, 10, 3, 8]), {
      colors: ["#f5ecd2", "#e2cfa6", "#fff8e6"],
      strokes: [
        line(at([22, -33, 42, -35, 43, -10]), 3, { paint: "#a8785a" }),
        line(at([12, -8, 24, -2, 34, -4]), 2.6, { paint: "#a8785a" }),
      ],
      light: 1.05,
      cut: fan(0, 0, 13),
      isSoft: true,
    })
    cut(ellipse(30 * side, -17, 8, 9, 12), {
      colors: ["#a03a98"],
      strokes: [spot(ring(30 * side, -17, 3.6), "#ffe27a")],
      light: 0.8,
      lead: 3.2,
    })
    cut(limb(at([2, -20, 9, -34, 15, -45]), [2.4, 2, 3]), {
      colors: ["#ffe2a8"],
      light: 1,
      lead: 2.6,
    })
  }
  wings(-1)
  wings(1)
  cut(ellipse(0, 4, 7, 24, 14), {
    colors: ["#8a6a5a", "#a8866c"],
    light: 0.9,
    cut: (_, y) => Math.floor((y + 40) / 11),
  })
})
