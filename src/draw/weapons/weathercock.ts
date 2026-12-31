import { box, oval } from "../things/shapes"
import { holdShaft, snap } from "./swings"
import type { WeaponLook } from "./weapon"

const GOLD = ["#ffc93a", "#ffb526"]
const BLUE = ["#2f6fd0", "#3f8ae6", "#58a4f2"]
const RED = "#ff4238"

/** A cock from the top of a roof, on its pole. */
export const weathercock: WeaponLook = {
  glass: [
    {
      points: box(-84, -5, 330, 10),
      colors: ["#b98046", "#d59a58"],
      isSharp: true,
      light: 1.05,
      cut: (x) => Math.floor((x + 84) / 46) % 2,
    },
    { points: oval(-86, 0, 10), colors: GOLD, light: 1.2 },
    // Which way the wind blows, on a little arm.
    { points: box(196, -34, 8, 68), colors: [GOLD[1]], isSharp: true },
    { points: oval(200, -36, 9), colors: [GOLD[0]], light: 1.3, outer: 4 },
    { points: oval(200, 36, 9), colors: [GOLD[0]], light: 1.3, outer: 4 },
    {
      // Its tail.
      points: [
        262, 4, 240, -8, 214, -40, 236, -52, 246, -38, 256, -60, 274, -46, 282,
        -16,
      ],
      colors: BLUE,
      light: 1.2,
      cut: (x, y) => Math.floor((x * 0.7 - y * 0.5 - 170) / 14),
    },
    {
      points: [250, 0, 262, 20, 288, 26, 312, 12, 322, -6, 304, -18, 272, -16],
      colors: ["#fff0c8", "#ffe09a"],
      light: 1.25,
      cut: (x) => (x < 288 ? 0 : 1),
    },
    {
      // Its comb, and what hangs under its beak.
      points: [
        300, -18, 294, -38, 308, -32, 314, -44, 322, -32, 334, -34, 328, -14,
      ],
      colors: [RED],
      light: 1.35,
      isSharp: true,
    },
    { points: oval(326, 14, 7, 10), colors: [RED], light: 1.35, outer: 4 },
    {
      points: oval(314, -8, 19, 17),
      colors: ["#fff6de"],
      light: 1.35,
    },
    {
      points: [326, -15, 362, 0, 326, 8],
      colors: ["#ff9a1e"],
      light: 1.4,
      isSharp: true,
    },
    { points: oval(317, -11, 4.5), colors: ["#2b2433"], light: 0.4, outer: 2 },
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
