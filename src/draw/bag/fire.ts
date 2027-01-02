import { line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"

/*
 * All fire is of large tongues of two panes. That of a foe is red at its foot. That of the
 * hero is gold on a blue foot, wherever it comes from, so that it is seen whom it helps.
 */

type Fire = Readonly<
  Record<"low" | "main" | "tip" | "heart", `#${string}`> & {
    /** What is painted at its foot. */
    foot?: `#${string}`
  }
>

const GOLD = {
  low: "#b84e14",
  main: "#ff9f24",
  tip: "#ffcf5a",
  heart: "#fff0a0",
  foot: "#48a6ff",
} as const
/** The glow of it. */
export const GOLD_GLOW = "#ffe27a"
export const FIRE_COLORS = ["#ffd45a", "#fff6c8", "#8ae8ff"]

/** A large flame with its foot on 0, 0: one tongue around another, and both bend over. */
export const flameOf = ({ low, main, tip, heart, foot }: Fire): Glass => [
  {
    points: [
      -22, 0, -27, -20, -17, -42, -19, -58, -8, -50, 3, -72, 8, -94, 15, -70,
      25, -46, 27, -20, 20, 0, 0, 6,
    ],
    colors: [main],
    light: 1.3,
    outer: 4.5,
    painted: {
      deep: low,
      high: tip,
      round: 16,
      grain: Math.PI / 2,
      strokes: [
        line([-15, -14, -13, -32, -12, -46], 3, { paint: "light" }),
        wash([14, -60, 18, -36, 16, -14], 8, 0.5, tip),
      ],
    },
  },
  {
    points: [-12, 0, -14, -15, -5, -32, 4, -54, 10, -32, 14, -15, 11, 0, 0, 4],
    colors: [heart],
    light: 1.55,
    outer: 3,
    painted: {
      deep: tip,
      high: "#fffbe0",
      round: 9,
      strokes: foot
        ? [spot([-14, 6, -12, -10, 0, -24, 11, -10, 13, 6], foot)]
        : [],
    },
  },
]
export const goldFlame = flameOf(GOLD)

const ofGold = {
  deep: GOLD.low,
  high: GOLD.tip,
  round: 18,
  grain: Math.PI / 2,
} as const

/** Half as wide as it was painted, and as high. */
export const BLAZE = { wide: 56, high: 150 }
/** What burns on a foe: three tongues of one fire, which stands behind it on 0, 0. */
export const blaze: Glass = [
  {
    points: [
      -42, 0, -56, -24, -52, -48, -60, -84, -40, -70, -31, -84, -24, -116, -6,
      -150, 3, -114, 17, -88, 30, -78, 50, -106, 51, -70, 59, -34, 44, 0, 0, 8,
    ],
    colors: [GOLD.main],
    light: 1.3,
    outer: 5,
    painted: {
      ...ofGold,
      strokes: [
        line([-42, -18, -40, -42, -46, -62], 4, { paint: "light" }),
        line([-16, -96, -8, -126], 4, { paint: "light" }),
      ],
    },
  },
  {
    points: [
      -24, -14, -28, -38, -18, -62, -8, -104, 6, -66, 24, -48, 30, -28, 22, -14,
      0, -8,
    ],
    colors: [GOLD.heart],
    light: 1.5,
    outer: 3,
    painted: { deep: GOLD.tip, high: "#fffbe0", round: 14 },
  },
]

/** As long as it can get, from the mouth at 0, 0 to the right. */
export const BREATH_LENGTH = 430
/** A breath of it: its tongues are blown back, and lick upward. */
export const breath: Glass = [
  {
    points: [
      0, 0, 56, -22, 112, -34, 138, -74, 172, -50, 232, -56, 262, -102, 304,
      -60, 352, -58, 398, -84, 404, -40, 430, -10, 398, 20, 330, 42, 236, 48,
      140, 36, 56, 18,
    ],
    colors: [GOLD.main],
    light: 1.3,
    outer: 5,
    painted: {
      ...ofGold,
      round: 24,
      grain: 0,
      strokes: [
        line([60, -14, 130, -30, 210, -42, 300, -46], 5, { paint: "light" }),
        spot([-4, -14, 46, -12, 78, 0, 46, 12, -4, 14], GOLD.foot),
      ],
    },
  },
  {
    points: [
      52, 0, 120, -16, 196, -24, 256, -44, 290, -28, 372, -26, 340, 4, 262, 22,
      160, 20, 90, 10,
    ],
    colors: [GOLD.heart],
    light: 1.5,
    outer: 3.5,
    painted: { deep: GOLD.tip, high: "#fffbe0", round: 14 },
  },
]
