import { hold } from "../heroes/moves"
import type { Ease } from "../pose"
import { between, line, spot } from "../glass/brush"
import { box, oval } from "../things/shapes"
import type { WeaponLook } from "./weapon"

const ENAMEL = "#2596aa"
const COPPER = { deep: "#4a163c", high: "#f0a070" }
const CREAM = { deep: "#8a6a98", high: "#fffbe4" }

/** It cuts for long, and so it has to be there all the sooner. */
const ladleOut: Ease = (part) => 1 - (1 - part) ** 9

/** From the kitchen, and as large as a pot. */
export const ladle: WeaponLook = {
  glass: [
    {
      points: [-38, -8, -26, -14, -18, -4, -26, 2, -20, 7, -34, 8],
      colors: ["#a8502f"],
      painted: COPPER,
    },
    {
      points: box(-24, -6, 122, 12),
      colors: ["#a8502f"],
      isSharp: true,
      painted: { ...COPPER, round: 7, grain: 0 },
    },
    {
      // Somebody has wound a dishcloth around it.
      points: [3, -9, 20, -11, 39, -9, 40, 9, 22, 10, 4, 9],
      colors: ["#e8d6b0"],
      outer: 4,
      painted: {
        ...CREAM,
        round: 9,
        strokes: between(
          [9, -12, 15, 0, 12, 12],
          [30, -12, 36, 0, 33, 12],
          4,
          (at) => line(at, 2.4, { paint: "#7a5a90", strength: 0.8 }),
        ),
      },
    },
    {
      points: [84, -18, 92, 18, 116, 42, 140, 42, 162, 18, 168, -18, 126, -14],
      colors: [ENAMEL],
      light: 1.1,
      outer: 6,
      painted: {
        deep: "#142a6c",
        high: "#a4f4ec",
        round: 34,
        hatch: 0.12,
        strokes: [
          // The enamel has come off where it was dropped.
          spot([101, 20, 110, 16, 116, 24, 112, 33, 104, 30], "#241640"),
          line([101, 20, 110, 16, 116, 24], 2, { paint: "light", width: [2] }),
          line([90, 0, 126, 9, 162, 0], 3, { paint: "#e8f0d8", width: [3] }),
        ],
      },
    },
    {
      points: oval(126, -18, 45, 11, 12),
      colors: ["#efe2c0"],
      light: 1.12,
      painted: { ...CREAM, round: 6 },
    },
    {
      points: oval(126, -17, 32, 5.5, 12),
      colors: ["#12305a"],
      light: 0.7,
      outer: 3,
      painted: {},
    },
  ],
  length: 168,
  load: {
    glass: [
      {
        points: [
          -37, 2, -30, -12, -12, -20, 10, -21, 30, -12, 37, 2, 18, 8, -18, 8,
        ],
        colors: ["#f08a24"],
        light: 1.35,
        painted: {
          deep: "#b0402a",
          high: "#ffe07a",
          round: 14,
          strokes: [
            spot(oval(-11, -10, 6, 4.6), "#4f8f1c"),
            spot(oval(13, -8, 7, 4.6), "#b83c1c"),
          ],
        },
      },
    ],
    x: 126,
    y: -18,
  },
  bladeLight: ["#d8fbff", "#8fe4ec", "#ffc27a"],
  swings: [
    {
      // Down and out, as if over a very large table.
      windup: {
        lean: -0.12,
        tall: 1.04,
        bodyTurn: -0.12,
        ...hold(-6, -108, -2.7),
        farHandX: 34,
        farHandY: -84,
      },
      cuts: [
        {
          lean: 0.13,
          tall: 0.95,
          bodyX: 12,
          bodyTurn: 0.08,
          ...hold(66, -64, -0.06),
          farHandX: -52,
          farHandY: -78,
        },
      ],
      ease: ladleOut,
    },
    {
      // And up from the bottom of the pot.
      windup: {
        lean: -0.05,
        tall: 0.93,
        bodyY: 6,
        bodyTurn: -0.08,
        ...hold(-36, -58, -3.4),
        farHandX: 34,
        farHandY: -84,
      },
      cuts: [
        {
          lean: 0.05,
          tall: 1.05,
          bodyX: 14,
          bodyTurn: -0.02,
          ...hold(68, -84, -0.42 - Math.PI * 2),
          farHandX: -50,
          farHandY: -60,
        },
      ],
      ease: ladleOut,
    },
  ],
}
