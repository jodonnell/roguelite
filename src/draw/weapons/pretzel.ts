import { hold } from "../heroes/moves"
import { oval } from "../things/shapes"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const CRUST = ["#e08a34", "#c86f24", "#f0a044", "#d67c2a"]
const HOLE = { colors: ["#3a2c56"], light: 0.45, outer: 5 }
const salt = (x: number, y: number) => ({
  points: oval(x, y, 4.5, 3.6, 6),
  colors: ["#ffffff"],
  light: 1.7,
  outer: 1.6,
})

/** Baked in the castle, and it would rather be there. */
export const pretzel: WeaponLook = {
  glass: [
    {
      points: [
        4, 0, -8, -30, 10, -54, 42, -58, 76, -44, 100, -16, 100, 16, 76, 44, 42,
        58, 10, 54, -8, 30,
      ],
      colors: CRUST,
      light: 1.15,
      outer: 6,
      cut: (x, y) => (x < 34 ? 0 : 2) + (y < 0 ? 0 : 1),
    },
    { points: [16, -14, 14, -34, 34, -40, 50, -28, 36, -12], ...HOLE },
    { points: [16, 14, 14, 34, 34, 40, 50, 28, 36, 12], ...HOLE },
    { points: [58, 0, 70, -20, 82, -10, 82, 10, 70, 20], ...HOLE },
    salt(-1, -30),
    salt(24, -49),
    salt(58, -42),
    salt(91, -12),
    salt(88, 20),
    salt(54, 45),
    salt(18, 47),
    salt(0, 28),
    salt(48, 0),
  ],
  length: 100,
  bladeLight: ["#ffe2b0", "#ffb45e", "#fff6de"],
  swings: [
    {
      windup: {
        lean: -0.16,
        bodyTurn: -0.18,
        ...hold(-34, -104, -2.7),
        farHandX: 26,
        farHandY: -96,
      },
      // The hand stays out there, empty.
      cuts: [
        {
          lean: 0.16,
          bodyX: 12,
          bodyTurn: 0.14,
          ...hold(80, -76, -0.1),
          farHandX: -54,
          farHandY: -84,
        },
      ],
      ease: snap,
    },
  ],
  highSwing: {
    windup: {
      lean: -0.24,
      tall: 0.94,
      bodyTurn: -0.12,
      helmTurn: -0.2,
      ...hold(-44, -66, -3.3),
      farHandX: 30,
      farHandY: -104,
    },
    cuts: [
      {
        lean: 0.04,
        tall: 1.07,
        helmTurn: -0.2,
        ...hold(58, -126, -0.9),
        farHandX: -54,
        farHandY: -62,
      },
    ],
    ease: snap,
  },
  isInFront: true,
  carried: {
    standing: hold(42, -58, -0.5),
    moving: hold(30, -60, -0.6),
  },
}
