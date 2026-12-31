import { line, spot, wash } from "../../glass/brush"
import type { Glass, Shape } from "../../glass/paintPart"
import { box, oval } from "../../things/shapes"

const TIN = { deep: "#2a2a90", high: "#c8f4ff" }
const BRASS = { deep: "#7a3048", high: "#fff0a0" }

/** One wing of it, up or down from the shaft at `x`, so large. */
const wing = (x: number, size: number, side: 1 | -1): Shape => {
  const at = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value * size * side : x + value * size))
  return {
    points: at([
      -8, 5, -20, 18, -25, 36, -14, 51, 2, 54, 18, 48, 25, 33, 19, 16, 8, 5,
    ]),
    colors: ["#38a4e0"],
    light: 1.2,
    outer: size > 0.8 ? 5.5 : 4.5,
    painted: {
      ...TIN,
      round: 13 * size,
      strokes: [
        // What one looks through.
        spot(
          at([-4, 20, -12, 33, -9, 42, 1, 45, 12, 39, 11, 28, 5, 19]),
          "#0a0418",
        ),
        line(at([-12, 24, -13, 39, -2, 46]), 2.6 * size, { paint: "light" }),
        wash(at([10, 14, 17, 27, 14, 41]), 5 * size, 0.5),
      ],
    },
  }
}

/** The wings of a key and the knob that holds them, seen from above, around `x`. */
export const wingsAt = (x: number, size = 1): Glass => [
  wing(x, size, -1),
  wing(x, size, 1),
  {
    points: oval(x, 0, 11 * size),
    colors: ["#f0b43c"],
    light: 1.25,
    outer: size > 0.8 ? 5 : 4,
    painted: { ...BRASS, round: 7 * size },
  },
]

/** What is seen in the back of a foe: it goes in at 0, 0, and its wings turn. */
export const STICKS_OUT = 26
export const littleWings: Glass = wingsAt(0, 0.62)
export const littleShaft: Glass = [
  {
    points: box(-STICKS_OUT, -5, STICKS_OUT + 8, 10),
    colors: ["#e0a038"],
    isSharp: true,
    light: 1.15,
    outer: 4,
    painted: { ...BRASS, round: 5 },
  },
]
