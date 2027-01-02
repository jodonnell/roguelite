import { hold } from "../heroes/moves"
import { line, spot } from "../glass/brush"
import type { Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { oval } from "../things/shapes"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const CRUST = "#c47428"
const BAKED = { deep: "#5a1c34", high: "#ffcf78", round: 13, hatch: 0.1 }

/** Where its salt lies. */
const SALT = [
  [-3, -31],
  [22, -47],
  [55, -43],
  [83, -24],
  [87, 14],
  [70, 38],
  [36, 47],
  [6, 41],
] as const

/** One end of the dough, which goes over the other. */
const end = (side: 1 | -1): Shape => ({
  points: limb(
    [-1, -25, 6, -14, 21, -5, 43, 4, 64, 16, 79, 31].map((value, i) =>
      i % 2 ? value * side : value,
    ),
    [9, 10, 10, 10, 9, 7],
  ),
  colors: [CRUST],
  outer: 5,
  painted: BAKED,
})

/** Baked in the castle, and it would rather be there. */
export const pretzel: WeaponLook = {
  glass: [
    {
      // Its back, and a great bend to each side.
      points: limb(
        [
          0, -20, 0, -30, 5, -41, 22, -47, 52, -44, 78, -28, 86, 0, 78, 28, 52,
          44, 22, 47, 5, 41, 0, 30, 0, 20,
        ],
        [8, 9, 10, 11, 12, 14, 14, 14, 12, 11, 10, 9, 8],
      ),
      colors: [CRUST],
      light: 1.05,
      outer: 6,
      painted: {
        ...BAKED,
        strokes: [
          // It has burst open in the oven, where it is thickest.
          line([84, -17, 90, 0, 84, 17], 9, { paint: "#ffe6ae", strength: 1 }),
          ...SALT.map(([x, y], i) =>
            spot(oval(x, y, 4, 3.4, 5 + (i % 2)), "#fffaf0"),
          ),
        ],
      },
    },
    end(1),
    end(-1),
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
        ...hold(34, -132, -1.4),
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
