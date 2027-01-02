import { alongLines, line, round, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"

const HAT = "#3b6fb0"
const LINING = "#f0b07c"
const CREAM = "#ffe9c4"
const LEAD = { outer: 7 }

/** It blew in one night, and it is too large for anybody. */
export const hat: Glass = [
  {
    points: [
      -46, -6, -50, -40, -38, -66, -8, -74, 14, -66, 40, -72, 50, -44, 47, -6,
    ],
    colors: [HAT, "#4a86c4"],
    light: 1.14,
    cut: alongLines([4, -90, -6, -40, 0, 10]),
    ...LEAD,
    painted: {
      deep: "#2a2070",
      high: "#d8f0ff",
      round: 20,
      hatch: 0.13,
      strokes: [
        line([-8, -70, 2, -56, 14, -64], 4),
        line([-38, -56, -42, -36, -40, -22], 4, { paint: "light" }),
        line([30, -60, 36, -44, 34, -28], 3),
      ],
    },
  },
  {
    points: [-49, -6, -51, -24, 0, -19, 51, -24, 49, -6, 0, 0],
    colors: [LINING],
    light: 1.3,
    outer: 4.5,
    painted: {
      deep: "#a85a78",
      high: "#fff2c4",
      round: 7,
      strokes: [line([-44, -16, 0, -11, 44, -16], 2.6, { paint: "light" })],
    },
  },
  {
    points: [
      -96, 0, -70, -10, -30, -5, 0, -3, 30, -5, 72, -12, 100, -6, 78, 9, 30, 13,
      -24, 13, -72, 12,
    ],
    colors: ["#4a86c4", HAT, "#5a98cc"],
    light: 1.16,
    cut: alongLines([-40, -20, -34, 20], [38, -20, 32, 20]),
    ...LEAD,
    painted: {
      deep: "#2a2070",
      high: "#d8f0ff",
      round: 9,
      strokes: [line([-78, 1, -20, 4, 60, 0], 3, { paint: "light" })],
    },
  },
]
/** What hangs on everything that somebody has handed in. No name is on it. */
export const tag: Glass = [
  {
    points: limb([0, 0, 2, 12, 0, 22], [1.6, 1.6]),
    colors: [CREAM],
    light: 1.1,
    outer: 2.4,
  },
  {
    points: [-11, 26, 0, 18, 11, 26, 12, 54, -12, 54],
    colors: [CREAM],
    isSharp: true,
    light: 1.4,
    outer: 4,
    painted: {
      deep: "#c08a7c",
      high: "#fffbe8",
      round: 5,
      strokes: [
        spot(round(0, 27, 2.2), "ink"),
        line([-7, 38, 7, 37], 2.2),
        line([-7, 45, 7, 44], 2.2),
      ],
    },
  },
]
