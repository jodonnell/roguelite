import { alongLines, between, line, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NO_LEAD } from "./pieces"

const PINK = "#ee5c78"
const ROSY = "#ffb48c"
const VIOLET = "#8a2468"
const DEEP_PINK = "#b02e70"
const PALE = "#ffd2c4"
const PALE_DEEP = "#c06a86"
const PALE_HIGH = "#fff6e0"
const FOLD = "#8a1e58"
const FLAME = "#ff9a2e"
const MOLTEN = "#ffc85a"
const NIGHT = "#2a0a2c"

const flame = (color: string, light: number): Glass => [
  {
    points: [
      -16, -2, -18, -20, -7, -40, 2, -66, 10, -38, 19, -20, 15, -2, 0, 5,
    ],
    colors: [color],
    light,
    outer: NO_LEAD,
    painted: {
      deep: "#ff5a0a",
      high: "#ffd84a",
      relief: 0.6,
      strokes: [
        wash([0, -4, 0, -14, 1, -28], 10, 0.9, "#fff0a0"),
        wash([-3, 2, 4, 1], 11, 0.4, "#7a6aff"),
      ],
    },
  },
]

const foot: Glass = [
  {
    points: [-13, 0, -14, -12, 4, -14, 17, -8, 20, 1],
    colors: [DEEP_PINK],
    painted: { deep: VIOLET, high: ROSY },
  },
]

/** Its eyes are holes in the wax, and what burns in it shines out of them. */
const EYES = {
  at: [
    [-6.5, -9],
    [24.5, -9],
  ],
  size: 9.5,
  color: "#ffb02e",
  high: "#fff6c0",
  dark: NIGHT,
} as const

/** So is its mouth. */
const mouth = (a: number, b: number, glows = false): Glass => [
  disc(12, 14, a, b, NIGHT, { light: 0.5, outer: 0, painted: {} }),
  ...(glows
    ? [
        disc(12, 14 + b * 0.25, a * 0.7, b * 0.62, "#ff8a1e", {
          light: 1.6,
          outer: 0,
          painted: { deep: "#c8301a", high: "#fff0a0", depth: 0.7 },
        }),
      ]
    : []),
]

const pool = (color: string, light: number, tall: number): Glass => [
  disc(0, 0, 34, tall, color, {
    light,
    painted: {
      deep: "#d85a1a",
      high: "#fff2a0",
      round: 8,
      strokes: [wash([-10, 1, 12, 1], tall * 0.9, 0.5, "light")],
    },
  }),
]

const wax = { deep: VIOLET, high: ROSY }
const paleWax = { deep: PALE_DEEP, high: PALE_HIGH }

/** An arm that has run down into a sleeve far too long for it, from 0, 0 down. */
const sleeve: Glass = [
  {
    points: [
      -11, -4, 0, -11, 11, -3, 13, 24, 18, 56, 21, 78, 13, 73, 8, 88, 1, 74, -6,
      86, -10, 70, -16, 74, -14, 36,
    ],
    colors: [PINK],
    light: 1.12,
    outer: 5,
    painted: {
      ...wax,
      round: 12,
      strokes: [
        line([-3, 4, -6, 22, -8, 38], 3, { paint: FOLD, strength: 0.6 }),
        line([6, 6, 8, 24, 13, 38], 3, { paint: FOLD, strength: 0.6 }),
        wash([-8, 2, 6, 0], 9, 0.4, "light"),
      ],
    },
  },
]

/** A drop that is still soft, so long, and hangs from 0, 0. */
const drop = (long: number, wide: number): Glass => [
  {
    points: [
      -wide,
      -7,
      wide,
      -7,
      wide * 0.62,
      long * 0.45,
      wide * 0.95,
      long * 0.8,
      0,
      long,
      -wide * 0.95,
      long * 0.8,
      -wide * 0.62,
      long * 0.45,
    ],
    colors: [PALE],
    light: 1.08,
    outer: 4.4,
    painted: {
      ...paleWax,
      strokes: [
        spot(round(wide * 0.3, long * 0.72, 2.2, 4), PALE_HIGH as `#${string}`),
      ],
    },
  },
]

/** An old candle, bent and run down into a skirt, with sleeves too long for it. */
export const puddlewick: FoeGlass = {
  scale: 0.76,
  trick: ["flame"],
  parts: {
    farFoot: { at: [-26, 0], glass: foot },
    nearFoot: { at: [18, 0], glass: foot },
    skirt: {
      at: [0, -10],
      hops: 0.3,
      glass: [
        {
          points: [
            -32, -50, -42, -28, -58, -6, -54, 9, -42, 2, -30, 11, -12, 3, 6, 11,
            24, 3, 40, 11, 50, 3, 59, 6, 56, -16, 42, -32, 34, -50,
          ],
          colors: [PINK],
          cut: alongLines(
            [-26, -62, -34, -30, -44, 14],
            [22, -62, 28, -30, 40, 14],
          ),
          inner: 3,
          painted: {
            deep: VIOLET,
            high: ROSY,
            round: 26,
            hatch: 0.08,
            strokes: [
              // Folds, as in a skirt of cloth.
              ...between(
                [-46, -34, -54, -14, -57, 2],
                [46, -36, 54, -16, 58, 2],
                9,
                (points) => line(points, 3, { paint: FOLD, strength: 0.6 }),
              ),
              wash([-46, -44, 0, -36, 46, -44], 16, 0.4),
              wash([-56, 6, 0, 8, 58, 6], 7, 0.3, "light"),
            ],
          },
        },
      ],
    },
    // A trunk in two halves, so that so much of it can bow.
    trunk: {
      on: "skirt",
      at: [0, -36],
      late: 0.08,
      glass: [
        {
          points: [
            -34, 10, -35, -20, -31, -58, -29, -84, 0, -90, 30, -84, 32, -50, 36,
            -18, 36, 8, 24, 17, 10, 9, -6, 18, -20, 10,
          ],
          colors: [PINK],
          light: 1.05,
          painted: {
            deep: VIOLET,
            high: ROSY,
            round: 30,
            hatch: 0.08,
            grain: Math.PI / 2,
            strokes: [
              wash([16, -70, 20, -30, 22, 4], 14, 0.24, "light"),
              ...between(
                [-24, -70, -28, -30, -28, 6],
                [26, -66, 27, -30, 28, 6],
                4,
                (points) => line(points, 3, { paint: FOLD, strength: 0.5 }),
              ),
            ],
          },
        },
      ],
    },
    farSleeve: {
      on: "trunk",
      at: [28, -84],
      late: 0.45,
      isBehind: true,
      points: Math.PI / 2,
      glass: sleeve,
    },
    neck: {
      on: "trunk",
      at: [0, -76],
      late: 0.16,
      glass: [
        {
          points: [
            -30, 14, -31, -20, -32, -50, -28, -76, 0, -82, 30, -76, 34, -50, 32,
            -18, 32, 12, 16, 21, 0, 12, -16, 21,
          ],
          colors: [PINK],
          light: 1.08,
          painted: {
            deep: VIOLET,
            high: ROSY,
            round: 30,
            hatch: 0.08,
            grain: Math.PI / 2,
            strokes: [
              wash([18, -56, 22, -24, 22, 8], 14, 0.24, "light"),
              wash([-24, -64, 0, -60, 28, -64], 16, 0.3),
            ],
          },
        },
      ],
    },
    head: {
      on: "neck",
      at: [0, -72],
      late: 0.3,
      glass: [
        {
          points: [
            -34, 6, -33, -14, -18, -22, 14, -22, 34, -14, 36, 6, 18, 10, 0, 10,
            -18, 10,
          ],
          colors: [PINK],
          light: 1.08,
          painted: {
            deep: VIOLET,
            high: ROSY,
            round: 30,
            grain: Math.PI / 2,
            strokes: [wash([-20, -12, 10, -10, 28, -10], 16, 0.4, "#ffb05a")],
          },
        },
        {
          // Its brow goes over into its face, without a joint.
          points: [
            -22, -8, 0, -12, 29, -8, 31, 12, 20, 25, 4, 27, -8, 25, -16, 12,
          ],
          colors: [PINK],
          light: 1.08,
          outer: NO_LEAD,
          painted: { deep: VIOLET, high: ROSY, relief: 0.15 },
        },
        {
          // It has run over at the rim for years.
          points: [
            -38, -2, -35, -20, 0, -27, 35, -20, 40, -2, 40, 20, 36, 28, 31, 21,
            29, 0, 14, -5, 0, -5, -16, -3, -32, 0,
          ],
          colors: [PALE],
          light: 1.08,
          outer: 3.6,
          painted: {
            deep: PALE_DEEP,
            high: PALE_HIGH,
            round: 9,
            strokes: [
              line([35, -2, 36, 8, 36, 20], 3, {
                paint: "light",
                strength: 0.6,
              }),
            ],
          },
        },
      ],
    },
    // Some of it is still soft, and swings when it moves.
    drip: {
      on: "head",
      at: [-25, -8],
      late: 0.5,
      hangs: true,
      glass: drop(50, 10),
    },
    shortDrip: {
      on: "head",
      at: [-7, -4],
      late: 0.35,
      hangs: true,
      glass: drop(24, 8),
    },
    face: { on: "neck", at: [2, -40] },
    eyes: {
      on: "face",
      blinks: true,
      looks: {
        idle: lamps(EYES, "calm"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "angry", true),
        rest: lamps(EYES, "tired"),
      },
    },
    // Its nose runs, as noses do in a draft.
    nose: {
      on: "face",
      at: [10, -4],
      late: 0.3,
      hangs: true,
      points: Math.PI / 2,
      glass: drop(23, 7.5),
    },
    mouth: {
      on: "face",
      at: [0, 9],
      looks: {
        idle: mouth(6, 4),
        windup: mouth(8, 11, true),
        strike: mouth(14, 12, true),
        rest: mouth(5, 7),
      },
    },
    pool: {
      on: "head",
      at: [0, -16],
      looks: {
        idle: pool(MOLTEN, 1.3, 10),
        windup: pool("#ff9a2e", 1.7, 17),
        strike: pool("#ff9a2e", 1.6, 11),
        rest: pool(DEEP_PINK, 0.8, 8),
      },
    },
    wick: {
      on: "head",
      at: [1, -14],
      glass: [
        {
          points: [-4, 3, -4, -9, 0, -16, 6, -15, 4, -7, 4, 3],
          colors: [NIGHT],
          light: 0.7,
          outer: 1.5,
          painted: { high: "#ff8a3a" },
        },
      ],
    },
    flame: {
      on: "head",
      at: [3, -22],
      late: 0.32,
      light: FLAME,
      looks: {
        idle: flame("#ff9a1e", 1.7),
        windup: flame("#ff6a1e", 1.8),
      },
    },
    nearSleeve: {
      on: "neck",
      at: [-28, -14],
      late: 0.5,
      points: Math.PI / 2,
      glass: sleeve,
    },
  },
  poses: {
    idle: { pose: {} },
    // It leans far back, as tall as it can be, with both of its arms up.
    windup: {
      pose: {
        skirt: { turn: -0.04, wide: 0.08 },
        trunk: { turn: -0.1, tall: 0.03 },
        neck: { turn: -0.12, tall: 0.03 },
        head: { turn: -0.12 },
        flame: { tall: 0.5, wide: 0.5 },
        nearSleeve: { turn: 2.9 },
        farSleeve: { turn: -2.9 },
        nose: { tall: 0.3 },
      },
      steps: 46,
      ease: creep,
    },
    // Then it goes over from the middle, and pours out its head.
    strike: {
      pose: {
        skirt: { turn: 0.06, wide: 0.12, tall: -0.08 },
        trunk: { turn: 0.38 },
        neck: { turn: 0.72 },
        head: { turn: 0.4 },
        flame: { tall: 0.1, wide: 0.3 },
        nearSleeve: { turn: -0.5 },
        farSleeve: { turn: 0.2 },
        drip: { tall: 0.35 },
      },
      steps: 9,
      ease: overshoot,
    },
    // It has run down to half of itself, and hangs its head.
    rest: {
      pose: {
        skirt: { wide: 0.14, tall: -0.1 },
        trunk: { tall: -0.16, wide: 0.1, turn: 0.07 },
        neck: { tall: -0.14, turn: 0.22 },
        head: { tall: -0.1, turn: 0.3, y: 4 },
        drip: { tall: 0.25 },
        nose: { tall: 0.4 },
        nearSleeve: { tall: 0.12 },
        farSleeve: { tall: 0.05 },
        flame: { tall: -0.68, wide: -0.45 },
      },
      steps: 30,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked }) {
    // It drags its foot along, and all that is above comes after, like a mast at sea.
    const step = Math.sin(walked / 13)
    const sway = Math.sin(time * 0.032)
    const isCalm = mood === "idle"
    const strain = mood === "windup" ? Math.sin(moodSteps * 0.8) * 0.012 : 0
    return {
      skirt: {
        turn: isCalm ? step * 0.03 : 0,
        wide: isCalm ? Math.abs(step) * 0.08 : 0,
      },
      trunk: { turn: (isCalm ? sway * 0.035 - step * 0.04 : 0) + strain },
      neck: {
        turn: (isCalm ? Math.sin(time * 0.032 - 0.9) * 0.06 : 0) + strain,
      },
      head: { turn: isCalm ? Math.sin(time * 0.032 - 1.8) * 0.07 : 0 },
      farFoot: { turn: step * 0.3 },
      nearFoot: { turn: -step * 0.3 },
      nose: { tall: ((time % 120) / 120) * 0.3 - 0.1 },
      flame: {
        tall: Math.sin(time * 0.33) * 0.1,
        wide: Math.sin(time * 0.24 + 1) * 0.07,
      },
    }
  },
  glow: { color: "#c85a2a", floor: "#ff9a4a" },
  splinters: [PINK, PALE, FLAME, DEEP_PINK, MOLTEN],
}
