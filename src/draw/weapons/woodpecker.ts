import { hold } from "../heroes/moves"
import { oval } from "../things/shapes"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const WING = ["#1f9a8a", "#2bb5a0", "#187a78"]
const peck = (y: number, turn: number) => ({
  windup: {
    lean: 0.05,
    bodyX: 2,
    ...hold(26, y - 6, -0.34),
    farHandX: 10,
    farHandY: y + 14,
  },
  cuts: [
    {
      lean: 0.12,
      tall: 0.97,
      bodyX: 10,
      ...hold(52, y, turn),
      farHandX: 40,
      farHandY: y + 14,
    },
  ],
  ease: snap,
})

/** A bird, held by its belly. It is quite willing. */
export const woodpecker: WeaponLook = {
  glass: [
    {
      points: [-18, -4, -58, -20, -66, -4, -52, 2, -62, 14, -20, 14],
      colors: WING,
      isSharp: true,
      light: 1.1,
      cut: (_, y) => (y < -3 ? 0 : y < 5 ? 1 : 2),
    },
    {
      points: [-26, 2, -14, -20, 14, -25, 36, -12, 34, 14, 12, 27, -14, 21],
      colors: ["#fff2d2", "#ffe2a4"],
      light: 1.2,
      cut: (x) => (x < 8 ? 0 : 1),
    },
    {
      points: [-34, -8, -14, -25, 12, -24, 16, -8, -6, 5, -30, 6],
      colors: WING,
      light: 1.15,
      cut: (x) => (x < -14 ? 2 : x < 2 ? 1 : 0),
    },
    {
      points: [18, -20, -12, -50, 14, -44, 14, -58, 32, -46, 40, -54, 50, -20],
      colors: ["#ff3a34", "#ff5a3c"],
      light: 1.4,
      isSharp: true,
      cut: (x) => (x < 18 ? 0 : 1),
    },
    { points: oval(36, -13, 21, 18), colors: ["#ff4a3a"], light: 1.3 },
    {
      points: [50, -20, 92, -4, 50, 0],
      colors: ["#ffd23a", "#ffb01e"],
      light: 1.35,
      isSharp: true,
      cut: (_, y) => (y < -8 ? 0 : 1),
    },
    { points: oval(40, -16, 8.5), colors: ["#ffffff"], light: 1.7, outer: 3 },
    { points: oval(42, -16, 3.4), colors: ["#2b2433"], light: 0.3, outer: 1 },
  ],
  length: 90,
  bladeLight: ["#fff2b8", "#ff8a5c", "#8fe8d8"],
  isThrust: true,
  swings: [peck(-74, -0.02), peck(-62, 0.08), peck(-84, -0.12)],
  isInFront: true,
  // It looks where it goes.
  carried: {
    standing: hold(44, -64, -0.3),
    moving: hold(38, -66, -0.15),
  },
}
