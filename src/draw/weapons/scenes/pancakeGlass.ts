import { line, spot, wash } from "../../glass/brush"
import { lampEye } from "../../glass/gaze"
import type { Glass } from "../../glass/paintPart"
import { oval } from "../../things/shapes"

/** Golden, with a pat of butter for a hat, and wide awake. */
export const cakeGlass: Glass = [
  {
    points: [
      38, 0, 34, 17, 20, 27, 2, 29, -18, 26, -33, 15, -39, -2, -32, -18, -17,
      -27, 3, -28, 22, -26, 34, -14,
    ],
    colors: ["#f0b050"],
    light: 1.2,
    outer: 6,
    painted: {
      deep: "#a8502f",
      high: "#fff0a8",
      round: 10,
      strokes: [
        spot(oval(2, 2, 27, 18, 12), "#d8863a", { strength: 0.75, soft: 5 }),
        wash([-22, 12, 0, 20, 22, 12], 6, 0.4),
        line([-9, 12, 0, 15, 9, 11], 3.4),
      ],
    },
  },
  {
    points: [-12, -26, 10, -30, 16, -17, -6, -13],
    colors: ["#ffe88a"],
    isSharp: true,
    light: 1.35,
    outer: 4,
    painted: { deep: "#e0a040", high: "#fffbd8", round: 6 },
  },
  ...([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 12,
        y: -1,
        size: 6.5,
        color: "#ffe070",
        high: "#fffbe0",
        inward: side < 0 ? 1 : -1,
        dark: "#4a1c34",
      },
      "wide",
    ),
  ),
]
