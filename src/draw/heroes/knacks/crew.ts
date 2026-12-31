import { along, line, spot, ring, wash } from "../../glass/brush"
import type { Glass } from "../../glass/paintPart"
import { lampEye } from "../../glass/gaze"

const CREAM = "#fff4d0"
const NAVY = "#2a5ac0"

/** Whoever is on duty wears it. It stands on 0, 0, a little to the side. */
export const sailorHat: Glass = [
  {
    points: [-22, -8, -26, -24, -10, -31, 12, -30, 27, -22, 22, -7],
    colors: [CREAM],
    light: 1.2,
    outer: 4.5,
    painted: {
      deep: "#8a7ad8",
      high: "#fffdf0",
      round: 12,
      strokes: [
        line([-20, -14, 0, -19, 20, -13], 1.8, { strength: 0.5 }),
        spot(ring(2, -30, 6, 4).slice(0, 24), "#7ae4ee"),
      ],
    },
  },
  {
    points: [-26, -12, 0, -7, 26, -12, 25, 1, 0, 5, -25, 1],
    colors: [NAVY],
    light: 1.2,
    outer: 4.5,
    painted: {
      deep: "#1a1a60",
      high: "#8ac8ff",
      strokes: [line([-22, -4, 0, 0, 22, -4], 2.2, { paint: "#ffd45e" })],
    },
  },
]

/** The worm on its hook, that flies to the right. Its 0, 0 is the eye of the hook. */
export const wormOnHook: Glass = [
  {
    points: [
      -4, -5, 26, -6, 44, 2, 50, 18, 42, 32, 24, 36, 14, 26, 18, 22, 26, 27, 36,
      25, 41, 16, 37, 7, 24, 3, -4, 4,
    ],
    colors: ["#ffc83a"],
    light: 1.4,
    outer: 4,
    painted: { deep: "#a85a1a", high: "#fffbd0" },
  },
  {
    points: [
      6, -14, 18, -20, 34, -14, 48, -20, 64, -14, 72, 0, 66, 12, 54, 12, 50, 2,
      36, 4, 22, -2, 10, 2,
    ],
    colors: ["#f0a0d0"],
    light: 1.3,
    outer: 4.5,
    painted: {
      deep: "#6a2a88",
      high: "#ffe8d0",
      round: 9,
      strokes: [
        wash([8, -2, 36, 2, 50, 2], 5, 0.4),
        ...along([12, -9, 34, -6, 54, -8], 6, (x, y) =>
          line([x, y - 9, x + 3, y, x, y + 8], 1.6, { strength: 0.6 }),
        ),
      ],
    },
  },
  ...lampEye(
    { x: 62, y: -4, size: 5, color: "#ffb01e", high: "#fffbd0", inward: 1 },
    "wide",
  ),
]
