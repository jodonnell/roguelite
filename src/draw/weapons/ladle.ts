import { hold } from "../heroes/moves"
import type { Ease } from "../pose"
import { box, oval } from "../things/shapes"
import type { WeaponLook } from "./weapon"

const ENAMEL = ["#38b8c8", "#55cfd8", "#2a9cb4"]

/** It cuts for long, and so it has to be there all the sooner. */
const ladleOut: Ease = (part) => 1 - (1 - part) ** 9

/** From the kitchen, and as large as a pot. */
export const ladle: WeaponLook = {
  glass: [
    {
      points: [-38, -8, -26, -14, -18, -4, -26, 2, -20, 7, -34, 8],
      colors: ["#ff5a48"],
      light: 1.2,
    },
    {
      points: box(-24, -6, 122, 12),
      colors: ["#ff5a48", "#e8443c"],
      isSharp: true,
      light: 1.15,
      cut: (x) => Math.floor((x + 24) / 41) % 2,
    },
    { points: box(4, -9, 34, 18), colors: ["#fff0cc"], light: 1.2, outer: 4 },
    {
      points: [84, -18, 92, 18, 116, 42, 140, 42, 162, 18, 168, -18, 126, -14],
      colors: ENAMEL,
      light: 1.15,
      cut: (x) => (x < 110 ? 0 : x < 143 ? 1 : 2),
    },
    {
      points: oval(126, -18, 45, 11, 12),
      colors: ["#fff6e2"],
      light: 1.3,
    },
    {
      points: oval(126, -17, 32, 5.5, 12),
      colors: ["#1c5a78"],
      light: 0.7,
      outer: 3,
    },
  ],
  length: 168,
  load: {
    glass: [
      {
        points: [
          -37, 2, -30, -12, -12, -20, 10, -21, 30, -12, 37, 2, 18, 8, -18, 8,
        ],
        colors: ["#ff8a2a", "#ffa53c", "#ff7420"],
        light: 1.4,
        inner: 2,
        cut: (x) => (x < -12 ? 0 : x < 12 ? 1 : 2),
      },
      {
        points: oval(-10, -11, 6, 5),
        colors: ["#9be04a"],
        light: 1.5,
        outer: 2,
      },
      { points: oval(13, -9, 7, 5), colors: ["#ffe27a"], light: 1.6, outer: 2 },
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
