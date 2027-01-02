import { line, wash } from "../../glass/brush"
import type { Glass } from "../../glass/paintPart"
import { ellipse } from "../../glass/shapes"
import { disc, NIGHT } from "../pieces"

/*
 * The bits that foes leave. They are nearly white, as each foe tints them with a color
 * of its own. Each lies around 0, 0.
 */

const PALE = "#fff8ec"
const painted = { deep: "#cdbfe0", high: "#ffffff" }
const LEAD = { outer: 5, light: 1.4 }

export const drop: Glass = [
  {
    points: [0, -20, 7, -5, 9, 6, 0, 14, -9, 6, -7, -5],
    colors: [PALE],
    ...LEAD,
    painted: { ...painted, round: 8 },
  },
]

/** It lies on the floor, seen from the side and a little from above. */
export const puddle: Glass = [
  {
    points: [
      -74, 1, -58, -7, -30, -8, -12, -12, 22, -11, 44, -7, 72, -4, 76, 3, 48, 7,
      6, 9, -44, 7,
    ],
    colors: [PALE],
    ...LEAD,
    painted: {
      ...painted,
      round: 9,
      strokes: [
        line([-44, -3, -20, -6, 8, -7], 4, { paint: "light" }),
        line([24, -5, 40, -3], 3, { paint: "light" }),
      ],
    },
  },
]

export const page: Glass = [
  {
    points: [-19, -22, -2, -25, 18, -21, 20, 20, 3, 17, -17, 22],
    colors: [PALE],
    ...LEAD,
    painted: {
      ...painted,
      round: 8,
      strokes: [-12, -4, 4, 12].map((y) =>
        line([-11, y + 1, 0, y - 1, y === 12 ? 4 : 13, y], 2.4, {
          strength: 0.7,
        }),
      ),
    },
  },
]

export const feather: Glass = [
  {
    points: [-32, 4, -14, -9, 12, -11, 30, -3, 14, 7, -12, 8],
    colors: [PALE],
    ...LEAD,
    painted: {
      ...painted,
      round: 7,
      strokes: [
        line([-30, 4, 0, -1, 26, -3], 2.4),
        ...[-12, 0, 12].map((x) => line([x, -1, x + 7, -8], 1.8)),
      ],
    },
  },
]

/** Torn out of a coat, with a seam still in it. */
export const snip: Glass = [
  {
    points: [
      -24, -10, -6, -14, 10, -9, 25, -13, 20, -1, 24, 9, 12, 12, 4, 7, -5, 14,
      -13, 8, -24, 12, -18, 1,
    ],
    colors: [PALE],
    ...LEAD,
    painted: {
      ...painted,
      round: 7,
      strokes: [line([-14, -3, 0, -5, 15, -3], 2.2)],
    },
  },
]

/** A ring that rolls: the night is seen through it. */
export const ring: Glass = [
  {
    points: ellipse(0, 0, 21),
    colors: [PALE],
    ...LEAD,
    painted: { ...painted, round: 6 },
  },
  disc(0, 0, 8, 8, NIGHT, { outer: 3, light: 0.4 }),
  disc(0, -14.5, 2.4, 2.4, NIGHT, { outer: 0, light: 0.4 }),
]

export const splint: Glass = [
  {
    points: [-34, 3, -22, -6, 8, -7, 36, -1, 12, 6, -18, 7],
    colors: [PALE],
    isSharp: true,
    ...LEAD,
    painted: {
      ...painted,
      round: 5,
      strokes: [line([-24, 1, 0, -1, 24, 0], 2)],
    },
  },
]

export const chunk: Glass = [
  {
    points: [-15, 9, -17, -5, -5, -14, 11, -11, 17, 2, 9, 12],
    colors: [PALE],
    isSharp: true,
    ...LEAD,
    painted: { ...painted, round: 7, strokes: [wash([-9, 6, 8, 6], 8, 0.5)] },
  },
]

export const wisp: Glass = [
  {
    points: [
      0, 26, -12, 12, -9, -4, 4, -14, 2, -28, 14, -14, 13, 2, 6, 12, 8, 20,
    ],
    colors: [PALE],
    light: 1.35,
    outer: 4,
    painted: { ...painted, round: 8 },
  },
]
