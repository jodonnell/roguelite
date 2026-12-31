import { line, wash } from "@/src/draw/glass/brush"
import { lampEye } from "@/src/draw/glass/gaze"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

const STEEL = { deep: "#4c4ca8", high: "#ffffff", round: 9, hatch: 0.1 }

/** A piece of a ring, around the two tines. */
const ringAt = (far: number, side: 1 | -1) =>
  limb(
    [-0.55, -0.2, 0.2, 0.55].flatMap((way) => [
      side * Math.cos(way) * far,
      -34 + Math.sin(way) * far,
    ]),
    [2, 5, 5, 2],
  )

/** It is never wrong, and says so. */
export const tuningFork: FindLook = {
  colors: ["#ffdc8c", "#fff8dc", "#c8a4ff"],
  emblem: [
    ...([1, -1] as const).flatMap((side) => [
      pane(ringAt(58, side), "#ffdc8c", { outer: 5, light: 1.35 }),
      pane(ringAt(80, side), "#c8a4ff", { outer: 5, light: 1.3 }),
    ]),
    pane(
      limb(
        [
          -26, -88, -27, -40, -26, -4, -14, 16, 0, 20, 14, 16, 26, -4, 27, -40,
          26, -88,
        ],
        [9, 9, 10, 11, 12, 11, 10, 9, 9],
      ),
      ["#c4d4f4", "#d4e2fc"],
      {
        light: 1.25,
        cut: (x) => (x > 0 ? 1 : 0),
        painted: {
          ...STEEL,
          strokes: [
            line([-24, -80, -25, -40, -24, -10], 2.4, { paint: "light" }),
            line([28, -80, 29, -40, 28, -10], 2.4, { paint: "light" }),
          ],
        },
      },
    ),
    pane(limb([0, 62, 0, 88], [8, 11]), "#a486f0", {
      painted: { deep: "#4c2c90", high: "#f0e4ff", round: 7 },
    }),
    pane(ellipse(0, 40, 27, 25), ["#d4e2fc"], {
      light: 1.25,
      painted: {
        ...STEEL,
        round: 16,
        strokes: [
          wash([-16, 54, 0, 60, 16, 54], 7, 0.3),
          line([-8, 54, 0, 50, 9, 53], 3),
        ],
      },
    }),
    ...lampEye(
      {
        x: -10,
        y: 38,
        size: 8,
        color: "#ffd45e",
        high: "#fff8c0",
        dark: DARK,
        inward: 1,
      },
      "angry",
    ),
    ...lampEye(
      {
        x: 11,
        y: 38,
        size: 8,
        color: "#ffd45e",
        high: "#fff8c0",
        dark: DARK,
        inward: -1,
      },
      "angry",
    ),
  ],
}
