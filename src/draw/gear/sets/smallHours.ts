import { strips } from "@/src/draw/glass/cuts"
import { pane } from "@/src/draw/finds/look"
import { ellipse } from "@/src/draw/glass/shapes"
import { fistIn, ringOf, type SetLook } from "../look"

const WAX = ["#efe6ff", "#d6c8f8", "#fbf6ff"]
const NIGHT = ["#6a5cd0", "#8274e8", "#564ab0"]
const FRAME = ["#a8bce8", "#c4d4f6"]
const FLAME = "#b8e8ff"

/** A flame that is nearly out, and burns blue. */
const flame = (x: number, y: number, size: number) => [
  pane(
    [-13, 0, -17, -20, 0, -56, 17, -20, 13, 0, 0, 7].map(
      (one, i) => (i % 2 ? y : x) + one * size,
    ),
    "#7ab4ff",
    { light: 1.6, outer: 5 },
  ),
  pane(
    [-6, -2, -8, -15, 0, -34, 8, -15, 6, -2].map(
      (one, i) => (i % 2 ? y : x) + one * size,
    ),
    "#f2fcff",
    { light: 1.9, outer: 2 },
  ),
]

export const smallHours: SetLook<
  "snufferHat" | "drippingCloak" | "burntMitten" | "coldSlippers"
> = {
  // An hourglass, in which only a little of the night is left.
  badge: [
    pane(
      [
        -48, -62, 48, -62, 44, -34, 10, 0, 44, 34, 48, 62, -48, 62, -44, 34,
        -10, 0, -44, -34,
      ],
      NIGHT,
      { outer: 9, light: 0.9, cut: strips(Math.PI / 2, 62) },
    ),
    pane([-24, -34, 24, -34, 6, -8, -6, -8], WAX, { light: 1.4, outer: 5 }),
    pane([-40, 62, -34, 42, 0, 20, 34, 42, 40, 62], WAX, {
      light: 1.4,
      outer: 5,
      cut: strips(0, 40),
    }),
    ...[-84, 60].map((y) =>
      pane([-62, y, 62, y, 62, y + 24, -62, y + 24], FRAME, {
        isSharp: true,
        outer: 9,
        light: 1.2,
        cut: strips(0, 42),
      }),
    ),
  ],
  pieces: {
    snufferHat: (metal) => [
      pane([-46, 44, -16, -72, 6, -86, 20, -70, 48, 44], metal, {
        cut: (x, y) => (y < -30 ? 1 : x < 0 ? 0 : 2),
        light: 1.2,
      }),
      pane(ringOf(66, 8, 17, 7), metal, { light: 1.3, outer: 6 }),
      pane([-72, 40, 0, 26, 72, 40, 64, 60, 0, 66, -64, 60], NIGHT, {
        cut: strips(0, 38),
        light: 1.2,
      }),
      ...flame(0, 34, 0.7),
    ],
    drippingCloak: (metal) => [
      pane(
        [
          -30, -70, -62, -40, -76, 50, -62, 74, -50, 46, -34, 84, -18, 50, 0,
          72, 18, 50, 34, 84, 50, 46, 62, 74, 76, 50, 62, -40, 30, -70,
        ],
        WAX,
        { cut: strips(0, 32), light: 1.2 },
      ),
      pane(
        [
          -34, -72, 0, -58, 34, -72, 58, -40, 30, -26, 0, -20, -30, -26, -58,
          -40,
        ],
        NIGHT,
        { cut: strips(0, 32), light: 1.2 },
      ),
      pane(ellipse(0, -30, 17, 16), metal, { light: 1.35 }),
      ...flame(0, 34, 0.75),
    ],
    burntMitten: (metal) => [
      pane([-84, 34, -62, -14, -22, 6, -42, 56], metal, {
        isSharp: true,
        cut: strips(0.5, 26),
        light: 1.25,
      }),
      ...fistIn(NIGHT),
      ...flame(46, -14, 0.95),
      pane(ellipse(2, 18, 10, 9), FLAME, { light: 1.5, outer: 4 }),
    ],
    coldSlippers: (metal) => [
      pane(
        [
          -70, 34, -72, -12, -46, -34, -8, -28, 24, -4, 56, 0, 78, -30, 86, -6,
          76, 34,
        ],
        NIGHT,
        { cut: (x) => (x < -30 ? 0 : x < 24 ? 1 : 2), light: 1.25 },
      ),
      pane(ellipse(-38, -30, 34, 15), WAX, { light: 1.3, cut: strips(0, 24) }),
      pane([-72, 28, 80, 28, 74, 50, -68, 50], metal, {
        isSharp: true,
        cut: strips(0, 50),
        light: 1.25,
      }),
      ...flame(78, -28, 0.55),
    ],
  },
}
