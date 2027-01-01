import { hold } from "../heroes/moves"
import { between, line } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { oval } from "../things/shapes"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const TEAL = "#1c8a86"
const WING = { deep: "#14205c", high: "#8af0d0" }
const CORAL = "#d0604a"
const CREST = { deep: "#5c1840", high: "#ffc090" }
const WOODEN = ["#fff2b8", "#ffc96a", "#c98a50"]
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
      colors: [TEAL],
      isSharp: true,
      painted: {
        ...WING,
        strokes: between([-22, -2, -58, -12], [-22, 10, -56, 11], 3, (at) =>
          line(at, 2.4, { strength: 0.6 }),
        ),
      },
    },
    {
      points: [-26, 2, -14, -20, 14, -25, 36, -12, 34, 14, 12, 27, -14, 21],
      colors: ["#ecd4a0"],
      light: 1.08,
      outer: 6,
      painted: {
        deep: "#85508a",
        high: "#fffbe0",
        round: 20,
        strokes: [
          [2, 17],
          [14, 8],
          [16, 19],
          [26, 11],
        ].map(([x, y]) => line([x - 3, y - 2, x, y + 2, x + 3, y - 2], 2.4)),
      },
    },
    {
      points: [-34, -8, -14, -25, 12, -24, 16, -8, -6, 5, -30, 6],
      colors: [TEAL],
      light: 1.08,
      painted: {
        ...WING,
        round: 14,
        strokes: [
          line([10, -16, -8, -8, -28, -4], 2.6, { strength: 0.7 }),
          line([8, -8, -8, -1, -24, 2], 2.4, { strength: 0.6 }),
        ],
      },
    },
    {
      points: [18, -20, -12, -50, 14, -44, 14, -58, 32, -46, 40, -54, 50, -20],
      colors: [CORAL],
      light: 1.12,
      isSharp: true,
      painted: {
        ...CREST,
        strokes: [
          line([30, -22, 14, -36, -2, -44], 2.6, { strength: 0.6 }),
          line([38, -26, 30, -38, 20, -50], 2.6, { strength: 0.6 }),
        ],
      },
    },
    {
      points: oval(36, -13, 21, 18),
      colors: [CORAL],
      light: 1.1,
      painted: { ...CREST, round: 16 },
    },
    {
      points: [50, -21, 92, -4, 50, 1],
      colors: ["#f0b83c"],
      light: 1.2,
      isSharp: true,
      painted: {
        deep: "#8a3f2c",
        high: "#fff6b8",
        strokes: [line([52, -9, 68, -7, 82, -5], 2.6)],
      },
    },
    ...lampEye(
      {
        x: 40,
        y: -15,
        size: 7.5,
        color: "#ffd84a",
        high: "#fffbd0",
        inward: 1,
        dark: "#2a0c34",
      },
      "sly",
    ),
  ],
  length: 90,
  bladeLight: ["#fff2b8", "#ff8a5c", "#8fe8d8"],
  isThrust: true,
  swings: [peck(-74, -0.02), peck(-62, 0.08), peck(-84, -0.12)],
  isInFront: true,
  crafts: {
    bores: ({ x, y, force }, { ring }, { hero }) =>
      ring({ x: x - hero.facing * 20, y }, 26 + force * 22, WOODEN, 9),
    through({ x, y, reach }, { crack, burst, glow, say, shakeBy }) {
      crack({ x, y }, { reach: reach + 60, colors: WOODEN })
      burst({ x, y }, { count: 10, colors: WOODEN, speed: 9, vy: -5, size: 20 })
      glow({ x, y }, 130, "#ffd070")
      say("through!", { x, y: y - 80 }, { color: "#ffe08a" })
      shakeBy(6)
    },
  },
  // It looks where it goes.
  carried: {
    standing: hold(44, -64, -0.3),
    moving: hold(38, -66, -0.15),
  },
}
