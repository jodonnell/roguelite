import { holdBoth, hold } from "../heroes/moves"
import type { Ease } from "../pose"
import { box, oval } from "../things/shapes"
import type { WeaponLook } from "./weapon"

const BRONZE = ["#e08a3a", "#f0a24a", "#c9702c", "#f7b95e"]

/** Slow to set out, and then nothing stops it. */
const heave: Ease = (part) => 1 - (1 - part) ** 5

/** The tongue of a great bell: a bar with a ball on it. */
export const clapper: WeaponLook = {
  glass: [
    { points: oval(-24, 0, 15), colors: ["#7c5cc4"], light: 1.1 },
    { points: oval(-24, 0, 6), colors: ["#2b2433"], light: 0.4, outer: 3 },
    {
      points: [-12, -6, 60, -8, 116, -13, 116, 13, 60, 8, -12, 6],
      colors: ["#6a4cb0", "#7f62cc"],
      isSharp: true,
      light: 1.1,
      cut: (x) => Math.floor((x + 12) / 34) % 2,
    },
    { points: box(4, -10, 9, 20), colors: ["#ffcf4a"], light: 1.3, outer: 4 },
    { points: box(62, -12, 9, 24), colors: ["#ffcf4a"], light: 1.3, outer: 4 },
    {
      points: [160, -15, 182, -11, 190, 0, 182, 11, 160, 15],
      colors: ["#ffcf4a"],
      light: 1.2,
    },
    {
      points: oval(132, 0, 38, 36, 12),
      colors: BRONZE,
      light: 1.15,
      inner: 3.5,
      cut: (x, y) => (y < -12 ? 3 : y < 10 ? (x < 132 ? 1 : 0) : 2),
    },
    {
      points: oval(122, -17, 10, 6),
      colors: ["#fff1cc"],
      light: 1.6,
      outer: 2,
    },
  ],
  length: 184,
  bladeLight: ["#ffe2a8", "#ffb45e", "#c9a6ff"],
  swings: [
    {
      windup: {
        lean: -0.16,
        tall: 1.03,
        bodyTurn: -0.14,
        helmTurn: -0.04,
        ...holdBoth(-14, -112, -2.75),
      },
      cuts: [
        {
          lean: 0.17,
          tall: 0.88,
          bodyX: 14,
          bodyY: 4,
          bodyTurn: 0.12,
          ...hold(66, -62, -0.1),
          farHandX: 48,
          farHandY: -60,
        },
      ],
      ease: heave,
    },
  ],
}
