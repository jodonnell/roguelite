import { between, line, ring, wash } from "@/src/draw/glass/brush"
import type { Glass } from "@/src/draw/glass/paintPart"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** So far its cloth goes from the middle: it is drawn as large as it hits. */
export const PURSE_SIZE = 56

const coin = (x: number, y: number, size: number) =>
  pane(ring(x, y, size).slice(0, 24), "#ffc636", {
    light: 1.4,
    outer: 5,
    painted: {
      deep: "#b8541e",
      high: "#fff8b8",
      round: 9,
      strokes: [line(ring(x, y, size * 0.55), 2.6, { paint: "#8a3a20" })],
    },
  })

/** Its neck is up, where the string goes. A patch says how old it is. */
export const purse: Glass = [
  coin(-15, -62, 13),
  coin(13, -66, 14),
  coin(0, -56, 13),
  pane(
    [-30, -62, -12, -52, 0, -58, 12, -52, 30, -64, 24, -40, 0, -34, -24, -40],
    "#3aa08c",
    {
      painted: { deep: "#1c2a6a", high: "#c8ffe0", round: 9 },
    },
  ),
  pane(
    [
      0, -42, 26, -36, 48, -10, 55, 20, 42, 46, 16, 56, -16, 56, -42, 46, -55,
      20, -48, -10, -26, -36,
    ],
    ["#2f9484"],
    {
      light: 1.2,
      painted: {
        deep: "#1a2064",
        high: "#a8ffd0",
        round: 34,
        hatch: 0.12,
        strokes: [
          ...between(
            [-20, -36, -38, 0, -30, 40],
            [20, -36, 38, 0, 30, 40],
            4,
            (points) => line(points, 3.4, { strength: 0.6 }),
          ),
          wash([-44, 26, -14, 50, 30, 44], 16, 0.35),
        ],
      },
    },
  ),
  pane([6, 2, 34, -4, 38, 24, 10, 30], "#e0a85c", {
    isSharp: true,
    outer: 4,
    light: 1.2,
    painted: {
      deep: "#8a4a68",
      high: "#fff0b4",
      round: 8,
      strokes: [
        [10, 8, 15, 5],
        [30, 2, 34, 6],
        [13, 24, 17, 27],
        [30, 20, 35, 19],
      ].map((points) => line(points, 3)),
    },
  }),
  pane(limb([-26, -39, 0, -34, 26, -39], [5, 6, 5]), "#ffc84a", {
    light: 1.3,
    outer: 4,
  }),
]

export const unclesSavings: FindLook = {
  colors: ["#ffcf4a", "#fff4c0", "#4ac0a0"],
  emblem: purse.map((shape) => ({
    ...shape,
    points: shape.points.map((at, i) => at * 1.32 + (i % 2 ? 8 : 0)),
    outer: (shape.outer ?? 7) * 1.15,
  })),
}
