import {
  alongLines,
  line,
  ring,
  round,
  spot,
  wash,
} from "@/src/draw/glass/brush"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { DARK, type FindLook, pane } from "./look"

/** Where the middle of the mask is, seen from the top of the hood. */
export const FACE_UNDER = { x: 17, y: 34 }

const LIGHT = "#7af0ff"

/** An eye of the mask, and the light of who is behind it. */
const holeAt = (x: number, y: number, size: number): Shape[] => [
  pane(ring(x, y, size, size * 1.15), DARK, { light: 0.4, outer: 3 }),
  pane(ring(x + size * 0.15, y, size * 0.42), LIGHT, { light: 1.8, outer: 0 }),
]

/**
 * A foe's face as somebody remembers it: two stubby horns, round eyes, rosy cheeks and
 * a mouth that means no harm.
 */
const faceOfSize = (size: number, outer: number): Glass => {
  const at = (points: readonly number[]) => points.map((one) => one * size)
  return [
    // The ribbon that it is tied on with.
    pane(
      at([-22, -6, -44, -14, -56, -4, -46, 4, -58, 16, -40, 12, -22, 4]),
      "#8a6ae0",
      {
        outer,
      },
    ),
    ...[-1, 1].map((side) =>
      pane(
        at([side * 8, -24, side * 14, -44, side * 25, -47, side * 24, -18]),
        ["#d99a5a"],
        {
          outer,
          painted: { deep: "#6a3a78", high: "#ffe0a0", round: 6 * size },
        },
      ),
    ),
    pane(
      at([
        -27, -10, -20, -27, 0, -33, 20, -27, 28, -10, 26, 12, 14, 28, 0, 33,
        -14, 28, -26, 12,
      ]),
      ["#f6e6c4", "#ecd6b4"],
      {
        light: 1.2,
        outer,
        inner: outer * 0.5,
        cut: alongLines(at([4, -40, -3, 0, 3, 40])),
        painted: {
          deep: "#8a6ab8",
          high: "#fffbe0",
          round: 18 * size,
          strokes: [
            wash(at([-19, 8, -14, 12, -9, 10]), 9 * size, 0.6, "#e89a8a"),
            wash(at([10, 10, 15, 12, 20, 8]), 9 * size, 0.6, "#e89a8a"),
            line(at([-10, 16, -3, 21, 5, 21, 12, 15]), 3 * size),
            line(at([-18, -19, -12, -23, -6, -20]), 2.6 * size),
            line(at([7, -21, 13, -24, 19, -19]), 2.6 * size),
            spot(round(1 * size, 9 * size, 2 * size), "ink"),
          ],
        },
      },
    ),
    ...holeAt(-11 * size, -6 * size, 7.5 * size),
    ...holeAt(13 * size, -6 * size, 7.5 * size),
  ]
}

/** As it is worn. */
export const face: Glass = faceOfSize(0.82, 4)

/** A pocket that was turned inside out, on the floor. Its foot is at 0, 0. */
export const lining: Glass = [
  pane(
    [
      -30, 0, -36, -14, -22, -30, -27, -44, -8, -52, 12, -50, 27, -42, 22, -28,
      36, -12, 30, 0,
    ],
    ["#cfc4f4", "#b8a8ec"],
    {
      outer: 5,
      inner: 2.5,
      cut: alongLines([-12, -60, -4, -30, -10, 6], [14, -60, 8, -30, 14, 6]),
      painted: {
        deep: "#4a3a9c",
        high: "#fbf4ff",
        round: 12,
        strokes: [
          line([-20, -42, 0, -46, 20, -40], 2, { strength: 0.6 }),
          line([-24, -8, -6, -12, 10, -8, 26, -10], 2, { strength: 0.6 }),
        ],
      },
    },
  ),
]

/** With holes for the eyes, in case that somebody is in. */
export const borrowedFace: FindLook = {
  colors: ["#f6d8a0", "#fff4d8", "#a88af0"],
  emblem: faceOfSize(1.75, 7),
}
