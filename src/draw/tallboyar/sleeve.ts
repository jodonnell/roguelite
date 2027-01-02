import { lip } from "../furniture/lip"
import { line } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { COAT, FUR, GOLD, tufts } from "./head"

/* His sleeves, without the hands in them. */

/** His sleeve, which is far too long. It lies along x, from its cuff on. */
const SLEEVE_LONG = 1800
export const SLEEVE_TALL = 72
const sleeveOf = (
  /** In stretches of 50, half as large as it is in the hall. */
  long: number,
  colors: readonly string[],
  deep: string,
  high: string,
  thread: `#${string}`,
): Glass => [
  {
    points: [
      ...Array.from({ length: long + 1 }, (_, i) => [
        i * 50,
        i % 2 ? -17 : -15,
      ]).flat(),
      ...Array.from({ length: long + 1 }, (_, i) => [
        (long - i) * 50,
        i % 2 ? 21 : 17,
      ]).flat(),
    ],
    colors,
    light: 0.9,
    outer: 4,
    cut: strips(0.3, 50),
    inner: 2,
    painted: {
      deep,
      high,
      round: 9,
      strokes: Array.from({ length: long * 2 - 1 }, (_, i) => {
        const x = 16 + i * 25
        return line([x, -13, x + 7, 0, x + 1, 15], 2.2, {
          paint: i % 4 ? thread : GOLD,
          strength: 0.7,
        })
      }),
    },
  },
]
/** It is stretched and pushed together, so this is as long as it mostly is. */
export const sleeve = sleeveOf(8, COAT, "#0c3050", "#b0ffd8", "#0c4c58")
/** The sleeve that is a bridge is all of the fur of its cuff, so nobody takes one for the other. */
export const furSleeve = sleeveOf(18, FUR, "#2a1050", "#e8c8ff", "#3c1c68")
/** The same, where it is stretched: one can walk on it. */
export const sleeveLip: Glass = [lip(0, SLEEVE_LONG, 0)]
/** The cuff at its end, of fur. */
export const cuff: Glass = [
  ...tufts([44, -46, 50, 0, 44, 46], 7, 24, -1.5),
  {
    points: [
      -38, -50, 30, -50, 48, -30, 50, 30, 30, 50, -38, 50, -50, 26, -50, -26,
    ],
    colors: FUR,
    light: 0.9,
    outer: 6,
    cut: strips(0, 26),
    painted: {
      deep: "#241038",
      high: "#d0a8ec",
      round: 13,
      hatch: 0.3,
      strokes: [-24, 0, 24].map((y) =>
        line([-28, y, 4, y + 4, 36, y], 2.4, {
          paint: "#c8a0e0",
          strength: 0.5,
        }),
      ),
    },
  },
]
/** With nobody's hand in it: its opening is at the left. */
export const openCuff: Glass = [
  ...cuff,
  {
    points: ellipse(-41, 0, 17, 41),
    colors: ["#1c0a24"],
    light: 0.5,
    outer: 5,
    painted: {},
  },
]
