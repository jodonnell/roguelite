import { along, line, wash } from "@/src/draw/glass/brush"
import { lampEye } from "@/src/draw/glass/gaze"
import type { Glass } from "@/src/draw/glass/paintPart"
import { limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

/** From its foot at 84 up to its head, as wide on both sides. */
const BODY = limb(
  [0, 84, 0, 62, 0, 30, 0, -6, 0, -34, 0, -58, 0, -78],
  [22, 34, 40, 27, 17, 25, 13],
)

const bandAt = (y: number) => (y > -32 && y < -8 ? 1 : 0)

/** On the run, and a little proud of it. */
const skittle: Glass = [
  pane(BODY, ["#fff0cc", "#4cc4b0"], {
    light: 1.2,
    cut: (_, y) => bandAt(y),
    painted: {
      deep: "#8a6ab8",
      high: "#fffbe2",
      round: 26,
      hatch: 0.12,
      grain: Math.PI / 2,
      strokes: [
        wash([-20, 60, -26, 30, -14, 0], 14, 0.3),
        line([-24, 46, 0, 53, 25, 46], 3, { strength: 0.6 }),
        ...along([-18, 12, 18, 12], 4, (x) =>
          line([x, 14, x * 1.2, 26, x * 1.3, 38], 1.8, { strength: 0.35 }),
        ),
        line([-7, -42, 2, -39, 11, -43], 2.6),
      ],
    },
  }),
  ...lampEye(
    {
      x: -7,
      y: -58,
      size: 6.5,
      color: "#ffd45e",
      high: "#fff8c0",
      dark: DARK,
      inward: 1,
    },
    "sly",
  ),
  ...lampEye(
    {
      x: 11,
      y: -58,
      size: 6.5,
      color: "#ffd45e",
      high: "#fff8c0",
      dark: DARK,
      inward: -1,
    },
    "sly",
  ),
]

const TILT = 0.34
const tilted = (points: readonly number[]) =>
  points.map((_, i) => {
    const at = i - (i % 2)
    const [x, y] = [points[at], points[at + 1]]
    return i % 2
      ? x * Math.sin(TILT) + y * Math.cos(TILT)
      : x * Math.cos(TILT) - y * Math.sin(TILT)
  })

/** What is left of whoever fell, and flies on. Its middle is at 0, 0. */
export const pin: Glass = skittle.map((shape) => ({
  ...shape,
  outer: 6,
  points: shape.points.map((value) => value * 0.62),
  painted: undefined,
  cut: shape.cut ? (_: number, y: number) => bandAt(y / 0.62) : undefined,
}))

/** The air behind whoever flies to the right, from 0, 0 back. */
export const wake: Glass = [
  pane([0, -30, -150, -40, -60, -20], ["#fff0cc"], {
    isSharp: true,
    outer: 4,
    light: 1.3,
  }),
  pane([6, -8, -210, 0, 6, 8], ["#8ce8d8"], {
    isSharp: true,
    outer: 4,
    light: 1.35,
  }),
  pane([0, 30, -130, 38, -60, 20], ["#fff0cc"], {
    isSharp: true,
    outer: 4,
    light: 1.3,
  }),
]

export const oneSkittle: FindLook = {
  colors: ["#fff0cc", "#7ce0d0", "#ffd45e"],
  emblem: [
    ...[
      [-40, -34, -84, -20, -50, -18],
      [-30, 4, -88, 18, -40, 20],
      [-30, 42, -80, 56, -40, 58],
    ].map((points) =>
      pane(points, "#7ce0d0", { isSharp: true, outer: 5, light: 1.2 }),
    ),
    ...skittle.map((shape) => ({
      ...shape,
      points: tilted(shape.points).map((value, i) =>
        i % 2 ? value * 0.98 : value * 0.98 + 18,
      ),
      cut: shape.cut
        ? (x: number, y: number) =>
            bandAt(
              (y / 0.98) * Math.cos(TILT) - ((x - 18) / 0.98) * Math.sin(TILT),
            )
        : undefined,
      painted: shape.painted && {
        ...shape.painted,
        strokes: shape.painted.strokes?.map((stroke) => ({
          ...stroke,
          points: tilted(stroke.points).map((value, i) =>
            i % 2 ? value * 0.98 : value * 0.98 + 18,
          ),
        })),
      },
    })),
  ],
}
