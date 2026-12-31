import { hold, holdBoth } from "../heroes/moves"
import { box, oval } from "../things/shapes"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const TILES = ["#e0405e", "#c42f58", "#f2607a"]
const STEEL = ["#bfe6f5", "#9fd2ea"]
const coil = (x: number) => ({
  points: [x, -15, x + 6, -17, x + 13, 15, x + 7, 17],
  colors: STEEL,
  isSharp: true,
  light: 1.3,
  outer: 4,
})

/** The top of a tower on a spring, held by what it once stood on. */
export const steeple: WeaponLook = {
  glass: [
    { points: box(-26, -7, 40, 14), colors: ["#8a5f3a"], isSharp: true },
    { points: box(-34, -13, 11, 26), colors: ["#ffcf4a"], light: 1.2 },
    coil(12),
    coil(22),
    coil(32),
    {
      points: box(46, -27, 32, 54),
      colors: ["#fff0cc", "#ffe0a0", "#f7d28c"],
      isSharp: true,
      light: 1.15,
      cut: (_, y) => (y < -9 ? 1 : y < 9 ? 0 : 2),
    },
    // Someone is at home.
    { points: oval(62, 0, 9, 7), colors: ["#ffb52e"], light: 1.8, outer: 3.5 },
    {
      points: [74, -37, 138, 0, 74, 37],
      colors: TILES,
      isSharp: true,
      light: 1.2,
      cut: (x, y) => (Math.floor((x - 74) / 17) + (y < 0 ? 0 : 1)) % 3,
    },
    { points: oval(140, 0, 9), colors: ["#ffd84a"], light: 1.5 },
  ],
  length: 145,
  bladeLight: ["#ffd9e2", "#ff8aa2", "#ffe08a"],
  swings: [
    {
      windup: {
        tall: 0.84,
        lean: -0.05,
        bodyY: 10,
        ...holdBoth(6, -100, 2.2),
      },
      cuts: [
        {
          tall: 1.1,
          lean: 0.08,
          bodyX: 6,
          ...hold(58, -78, 0.5),
          farHandX: 42,
          farHandY: -84,
        },
      ],
      ease: snap,
    },
  ],
  isInFront: true,
  carried: {
    standing: hold(50, -52, -1.05),
    moving: hold(34, -54, -0.75),
  },
}
