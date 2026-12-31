import { along, line, wash } from "@/src/draw/glass/brush"
import { lampEye } from "@/src/draw/glass/gaze"
import type { Glass } from "@/src/draw/glass/paintPart"
import { limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"
import { placed } from "./placed"

/** From its foot at 84 up to its head, as wide on both sides. */
const BODY = limb(
  [0, 84, 0, 62, 0, 30, 0, -6, 0, -34, 0, -58, 0, -78],
  [22, 34, 40, 27, 17, 25, 13],
)

/** On the run, and a little proud of it. */
const skittle: Glass = [
  pane(BODY, "#fff0cc", {
    light: 1.2,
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
  pane([-19, -31, 19, -31, 25, -9, 0, -5, -25, -9], "#3cc0ac", {
    light: 1.25,
    outer: 4,
    painted: { deep: "#2c5ca0", high: "#c8fff0", round: 12 },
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

/** What is left of whoever fell, and flies on. Its middle is at 0, 0. */
export const pin: Glass = placed(skittle.slice(0, 2), { size: 0.62 })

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
    ...placed(skittle, { size: 0.98, tilt: 0.34, x: 18 }),
  ],
}
