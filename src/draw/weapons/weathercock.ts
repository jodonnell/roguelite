import { alongLines, line } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { box, oval } from "../things/shapes"
import { holdShaft, snap } from "./swings"
import type { WeaponLook } from "./weapon"

const GOLD = "#f0b83c"
const GILT = { deep: "#8a3f2c", high: "#fff0a0" }
/** Copper that has been out in the rain for a hundred years. */
const GREEN = { deep: "#143a6e", high: "#b4f8dc" }
const RUST = { deep: "#5a1c34", high: "#ffb088" }

/** A cock from the top of a roof, on its pole. */
export const weathercock: WeaponLook = {
  glass: [
    {
      points: box(-84, -5.5, 330, 11),
      colors: ["#8a5638"],
      isSharp: true,
      painted: { deep: "#341648", high: "#e8b080", grain: 0, round: 7 },
    },
    {
      points: oval(-86, 0, 10),
      colors: [GOLD],
      painted: { ...GILT, round: 9 },
    },
    // Which way the wind blows, on a little arm.
    {
      points: box(196, -34, 8, 68),
      colors: [GOLD],
      isSharp: true,
      painted: GILT,
    },
    ...[-36, 36].map((y) => ({
      points: oval(200, y, 9),
      colors: [GOLD],
      outer: 4,
      painted: { ...GILT, round: 8 },
    })),
    {
      // Its tail.
      points: [
        262, 4, 240, -8, 214, -40, 236, -52, 246, -38, 256, -60, 274, -46, 282,
        -16,
      ],
      colors: ["#2f9a94"],
      light: 1.08,
      cut: alongLines([244, -44, 256, -22, 264, 4]),
      painted: {
        ...GREEN,
        round: 12,
        strokes: [
          line([222, -42, 242, -22, 258, -4], 2.6, { strength: 0.6 }),
          line([260, -52, 266, -32, 270, -10], 2.6, { strength: 0.6 }),
        ],
      },
    },
    {
      points: [250, 0, 262, 20, 288, 26, 312, 12, 322, -6, 304, -18, 272, -16],
      colors: [GOLD],
      light: 1.1,
      outer: 6,
      painted: {
        ...GILT,
        round: 18,
        strokes: [
          // One wing, hammered into the sheet.
          line([262, -4, 276, 12, 298, 4], 3),
          line([268, -6, 280, 4, 298, -4], 2.4, { strength: 0.7 }),
        ],
      },
    },
    {
      // Its comb, and what hangs under its beak.
      points: [
        300, -18, 294, -38, 308, -32, 314, -44, 322, -32, 334, -34, 328, -14,
      ],
      colors: ["#c05a40"],
      isSharp: true,
      painted: RUST,
    },
    {
      points: oval(326, 14, 7, 10),
      colors: ["#c05a40"],
      outer: 4,
      painted: RUST,
    },
    {
      points: oval(314, -8, 19, 17),
      colors: [GOLD],
      light: 1.15,
      painted: { ...GILT, round: 15 },
    },
    {
      points: [326, -15, 362, 0, 326, 8],
      colors: ["#f4e6c0"],
      light: 1.25,
      isSharp: true,
      painted: {
        deep: "#a8683c",
        high: "#fffbe4",
        strokes: [line([328, -1, 340, -1, 352, 0], 2.4)],
      },
    },
    ...lampEye(
      {
        x: 316,
        y: -11,
        size: 5,
        color: "#8af0e0",
        high: "#f0fff8",
        inward: 1,
        dark: "#241040",
      },
      "calm",
    ),
  ],
  length: 358,
  bladeLight: ["#fff2b8", "#ffd45a", "#9fd0ff"],
  isThrust: true,
  swings: [
    {
      windup: {
        lean: -0.14,
        bodyX: -10,
        bodyTurn: -0.08,
        ...holdShaft(-62, -76, 0.02, 74, 18),
      },
      cuts: [
        {
          lean: 0.1,
          tall: 0.94,
          bodyX: 12,
          bodyTurn: 0.04,
          ...holdShaft(34, -66, -0.13, 52, 0),
        },
      ],
      ease: snap,
    },
    {
      // From low down, so that it pecks upwards.
      windup: {
        lean: -0.06,
        tall: 0.94,
        bodyX: -8,
        ...holdShaft(-60, -56, -0.1, 74, 18),
      },
      cuts: [
        {
          lean: 0.08,
          bodyX: 14,
          bodyTurn: 0.02,
          ...holdShaft(36, -80, -0.2, 52, 0),
        },
      ],
      ease: snap,
    },
  ],
  highSwing: {
    windup: {
      tall: 0.88,
      bodyY: 8,
      helmTurn: -0.2,
      ...holdShaft(30, -28, -1.56, 60, 10),
    },
    cuts: [
      {
        tall: 1.08,
        helmTurn: -0.32,
        ...holdShaft(24, -112, -1.57, 20, -20),
      },
    ],
    ease: snap,
  },
  carried: {
    standing: holdShaft(46, -40, -1.32, 26, 0),
    // Over the shoulder, with the cock looking back.
    moving: holdShaft(30, -72, -2.86, 0, 0),
  },
}
