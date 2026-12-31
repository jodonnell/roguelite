import { line, ring, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"

const BRASS = "#e8a83a"

/** A lantern such as one takes along to look under a bed, with the middle at 0. */
export const LANTERN: Glass = [
  {
    points: ring(0, -56, 15, 13).slice(0, 24),
    colors: [BRASS],
    light: 1.1,
    outer: 5,
  },
  {
    points: ring(0, -56, 7, 6).slice(0, 24),
    colors: ["#1a0a2c"],
    light: 0.3,
    outer: 3,
  },
  {
    points: [-30, 34, -36, 0, -28, -30, 28, -30, 36, 0, 30, 34],
    colors: ["#ffe9a8", "#fff6d0", "#ffd98a"],
    light: 1.75,
    cut: (x) => Math.floor((x + 36) / 24),
    inner: 4,
    outer: 6,
    painted: {
      deep: "#f0a04a",
      high: "#fffdf0",
      round: 14,
      strokes: [wash([-20, 24, 0, 28, 20, 24], 8, 0.25)],
    },
  },
  {
    points: [0, -20, 9, -2, 8, 12, 0, 18, -8, 12, -9, -2],
    colors: ["#fffbe8"],
    light: 2,
    outer: 0,
    painted: { deep: "#ffc050", high: "#ffffff", round: 6 },
  },
  {
    points: [-26, -30, -14, -46, 14, -46, 26, -30, 0, -26],
    colors: [BRASS],
    light: 1.15,
    outer: 5.5,
    painted: {
      deep: "#8a2f4c",
      high: "#fff0a0",
      round: 8,
      strokes: [line([-14, -36, 0, -39, 12, -37], 3, { paint: "light" })],
    },
  },
  {
    points: [-34, 32, 34, 32, 38, 48, 0, 54, -38, 48],
    colors: [BRASS],
    light: 1.1,
    outer: 5.5,
    painted: {
      deep: "#8a2f4c",
      high: "#fff0a0",
      round: 7,
      strokes: [line([-26, 40, 0, 44, 26, 40], 3, { paint: "light" })],
    },
  },
]
