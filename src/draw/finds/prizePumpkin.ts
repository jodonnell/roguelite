import { line, wash } from "@/src/draw/glass/brush"
import { alongLines } from "@/src/draw/glass/brush"
import { lampEye } from "@/src/draw/glass/gaze"
import type { Glass } from "@/src/draw/glass/paintPart"
import { limb, soften } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** It sits on 0, 0. */
const BODY = soften([
  0, 2, -30, 4, -54, -8, -64, -36, -52, -64, -26, -74, 0, -68, 26, -74, 52, -64,
  64, -36, 54, -8, 30, 4,
])
const RIBS = [
  [-26, -90, -36, -36, -24, 20],
  [26, -90, 36, -36, 24, 20],
]

const stalk = pane(limb([0, -66, 2, -82, 16, -94], [9, 6.5, 8]), "#78b04c", {
  painted: { deep: "#28506c", high: "#e4f8a0", round: 6 },
})

const fruit = (colors: readonly string[], deep: string, high: string) =>
  pane(BODY, colors, {
    light: 1.2,
    cut: alongLines(...RIBS),
    painted: {
      deep,
      high,
      round: 26,
      hatch: 0.1,
      grain: Math.PI / 2,
      strokes: [
        wash([-34, -62, -42, -34, -30, -2], 9, 0.3),
        wash([34, -62, 42, -34, 30, -2], 9, 0.3),
        line([-52, -52, -57, -34, -48, -14], 2.4, { strength: 0.4 }),
        line([52, -52, 57, -34, 48, -14], 2.4, { strength: 0.4 }),
      ],
    },
  })

/** Still asleep. */
export const greenPumpkin: Glass = [
  stalk,
  fruit(["#86c468", "#98d078", "#78b85e"], "#24586c", "#eeffb4"),
  pane(limb([-26, -36, -17, -31, -8, -36], [2, 3, 2]), DARK, {
    outer: 0,
    light: 0.4,
  }),
  pane(limb([8, -36, 17, -31, 26, -36], [2, 3, 2]), DARK, {
    outer: 0,
    light: 0.4,
  }),
]

/** Wide awake, with a light in it. */
export const ripePumpkin: Glass = [
  stalk,
  fruit(["#ffa63c", "#ffb84e", "#f8962e"], "#8c3c78", "#fff2a0"),
  ...[-1, 1].map((side) =>
    pane([side * 8, -36, side * 28, -46, side * 26, -28], "#fff8b0", {
      isSharp: true,
      outer: 4,
      light: 1.7,
    }),
  ),
  pane(
    [
      -32, -22, -16, -15, -10, -20, -3, -13, 4, -20, 12, -14, 32, -22, 18, -5,
      0, -1, -18, -5,
    ],
    "#fff8b0",
    { isSharp: true, outer: 4, light: 1.7 },
  ),
]

const PAPER = { deep: "#6c58b8", high: "#fdf6ff", round: 6 }

/** It has never forgotten the day of the prize. */
export const prizePumpkin: FindLook = {
  colors: ["#ffb84e", "#fff2a0", "#98d078"],
  emblem: [
    ...[
      stalk,
      fruit(["#ffa63c", "#ffb84e", "#f8962e"], "#8c3c78", "#fff2a0"),
    ].map((shape) => ({
      ...shape,
      points: shape.points.map((value, i) =>
        i % 2 ? value * 1.28 + 66 : value * 1.28,
      ),
      cut: shape.cut
        ? (x: number, y: number) => shape.cut?.(x / 1.28, (y - 66) / 1.28) ?? 0
        : undefined,
      painted: shape.painted && {
        ...shape.painted,
        strokes: shape.painted.strokes?.map((stroke) => ({
          ...stroke,
          points: stroke.points.map((value, i) =>
            i % 2 ? value * 1.28 + 66 : value * 1.28,
          ),
        })),
      },
    })),
    ...lampEye(
      {
        x: -24,
        y: 14,
        size: 11,
        color: "#fff0a0",
        high: "#ffffe0",
        dark: DARK,
        inward: 1,
      },
      "calm",
    ),
    ...lampEye(
      {
        x: 24,
        y: 14,
        size: 11,
        color: "#fff0a0",
        high: "#ffffe0",
        dark: DARK,
        inward: -1,
      },
      "calm",
    ),
    pane(limb([-14, 36, 0, 41, 14, 36], [2, 3.4, 2]), DARK, {
      outer: 0,
      light: 0.4,
    }),
    // First prize.
    pane([44, 50, 34, 84, 48, 78, 56, 88, 60, 56], "#a486f0", {
      isSharp: true,
      outer: 5,
      painted: PAPER,
    }),
    pane([62, 50, 64, 86, 74, 76, 86, 80, 74, 48], "#a486f0", {
      isSharp: true,
      outer: 5,
      painted: PAPER,
    }),
    pane(
      Array.from({ length: 20 }, (_, i) => {
        const far = i % 2 ? 18 : 25
        const way = (i / 20) * Math.PI * 2
        return [60 + Math.cos(way) * far, 40 + Math.sin(way) * far]
      }).flat(),
      "#c8a4ff",
      { light: 1.25, outer: 5, painted: PAPER },
    ),
    pane(limb([58, 33, 61, 30, 61, 50], [2, 3, 3]), DARK, {
      outer: 0,
      light: 0.4,
    }),
  ],
}
