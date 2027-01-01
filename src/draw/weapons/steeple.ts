import { hold, holdBoth } from "../heroes/moves"
import { along, line } from "../glass/brush"
import type { Shape } from "../glass/paintPart"
import { box, oval } from "../things/shapes"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const GOLD = "#f0b83c"
const GILT = { deep: "#8a3f2c", high: "#fff0a0" }
const coil = (x: number): Shape => ({
  points: [x, -15, x + 7, -17, x + 14, 15, x + 7, 17],
  colors: ["#8fb4d0"],
  isSharp: true,
  outer: 4,
  painted: { deep: "#2c3078", high: "#f0fbff", round: 4 },
})

/** The top of a tower on a spring, held by what it once stood on. */
export const steeple: WeaponLook = {
  glass: [
    {
      points: box(-26, -7, 40, 14),
      colors: ["#7a4a34"],
      isSharp: true,
      painted: { deep: "#2c1440", high: "#e0a070", grain: 0, round: 8 },
    },
    {
      points: box(-34, -13, 11, 26),
      colors: [GOLD],
      painted: { ...GILT, round: 6 },
    },
    coil(12),
    coil(22),
    coil(32),
    {
      points: box(46, -27, 32, 54),
      colors: ["#e4c890"],
      isSharp: true,
      painted: {
        deep: "#7a4a86",
        high: "#fff8d8",
        round: 14,
        strokes: [
          line([54, -28, 54, -12], 2, { strength: 0.5 }),
          line([64, 28, 64, 13], 2, { strength: 0.5 }),
        ],
      },
    },
    {
      // Someone is at home.
      points: [52, -8, 62, -8, 69, -5, 71, 0, 69, 5, 62, 8, 52, 8],
      isSharp: true,
      colors: ["#ffb52e"],
      light: 1.7,
      outer: 4,
      painted: { deep: "#ff8a1e", high: "#fff6c0", relief: 0.4 },
    },
    {
      points: [74, -37, 138, 0, 74, 37],
      colors: ["#7a48c0"],
      isSharp: true,
      light: 1.1,
      outer: 6,
      painted: {
        deep: "#28105c",
        high: "#e0a8ff",
        round: 22,
        // Rows of slates, that get smaller towards the top.
        strokes: [88, 101, 113].flatMap((x, i) => {
          const half = ((138 - x) / 64) * 37
          return along([x, -half, x + 3, 0, x, half], 6 - i, (_, y) =>
            line(
              [x - 1, y - half / (6 - i), x + 6, y, x - 1, y + half / (6 - i)],
              2.6,
              {
                width: [2.4],
                strength: 0.75,
              },
            ),
          )
        }),
      },
    },
    {
      points: oval(140, 0, 9),
      colors: [GOLD],
      light: 1.25,
      painted: { ...GILT, round: 9 },
    },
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
          ...hold(75, -80, 0.2),
          farHandX: 58,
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
