import { alongLines, between, line, spot, ring, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { easeOut, creep } from "../pose"
import type { FoeGlass } from "./figure"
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
const eyesIn = (look: Look, pupil?: string): Glass =>
  ([1, -1] as const).flatMap((inward) =>
    lampEye(
      {
        x: 9 - inward * 15.5,
        y: -9,
        size: 9.5,
        color: "#ffb02e",
        high: "#fff6c0",
        inward,
        dark: NIGHT,
        pupil,
      },
      look,
    ),
  )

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

/** A candle that has run down into a skirt, and spills more of it. */
export const puddlewick: FoeGlass = {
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
            -38, -62, -52, -34, -64, -6, -58, 9, -44, 2, -30, 11, -12, 3, 6, 11,
            24, 3, 40, 11, 54, 3, 64, 6, 62, -20, 48, -40, 38, -62,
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
    trunk: {
      on: "skirt",
      at: [0, -36],
      late: 0.12,
      glass: [
        {
          points: [
            -44, 6, -41, -26, -34, -62, 0, -62, 35, -62, 41, -26, 46, 6, 24, 16,
            0, 12, -22, 17,
          ],
          colors: [PINK],
          light: 1.05,
          painted: {
            deep: VIOLET,
            high: ROSY,
            round: 32,
            hatch: 0.08,
            grain: Math.PI / 2,
            strokes: [
              wash([-30, -56, 0, -52, 32, -56], 16, 0.35),
              wash([18, -48, 24, -18, 26, 4], 14, 0.22, "light"),
              line([-33, -28, -36, -8, -33, 8], 3, {
                paint: FOLD,
                strength: 0.6,
              }),
              line([37, -14, 38, -2, 34, 10], 3, {
                paint: FOLD,
                strength: 0.6,
              }),
            ],
          },
        },
      ],
    },
    head: {
      on: "trunk",
      at: [0, -58],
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
    // One drop of it is still soft, and swings when it moves.
    drip: {
      on: "head",
      at: [-24, -8],
      late: 0.5,
      hangs: true,
      glass: [
        {
          points: [-10, -6, 9, -6, 7, 20, 9, 36, 0, 46, -9, 36, -6, 20],
          colors: [PALE],
          light: 1.08,
          outer: 4.6,
          painted: {
            deep: PALE_DEEP,
            high: PALE_HIGH,
            strokes: [
              spot(ring(3, 33, 2.2, 4).slice(0, 24), PALE_HIGH as `#${string}`),
            ],
          },
        },
      ],
    },
    face: { on: "trunk", at: [4, -30] },
    eyes: {
      on: "face",
      blinks: true,
      looks: {
        idle: eyesIn("calm"),
        windup: eyesIn("angry", "#e81c10"),
        strike: eyesIn("angry", "#e81c10"),
        rest: eyesIn("tired"),
      },
    },
    mouth: {
      on: "face",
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
    flame: {
      on: "head",
      at: [2, -20],
      late: 0.32,
      light: FLAME,
      looks: {
        idle: flame("#ff9a1e", 1.7),
        windup: flame("#ff6a1e", 1.8),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // It leans back to throw all that is in its head.
    windup: {
      pose: {
        skirt: { turn: -0.06, wide: 0.05 },
        trunk: { turn: -0.26, tall: 0.12 },
        head: { turn: -0.28, y: -4 },
        flame: { tall: 0.6, wide: 0.35 },
        nearFoot: { turn: -0.25, x: 4 },
      },
      steps: 44,
      ease: creep,
    },
    strike: {
      pose: {
        skirt: { turn: 0.06, wide: 0.12, tall: -0.08 },
        trunk: { turn: 0.42, tall: -0.05 },
        head: { turn: 0.5, x: 0 },
        flame: { tall: 0.1, wide: 0.2 },
      },
      steps: 6,
    },
    rest: {
      pose: {
        skirt: { wide: 0.16, tall: -0.2 },
        trunk: { tall: -0.24, turn: 0.1 },
        head: { tall: -0.2, turn: 0.18, y: 6 },
        drip: { tall: 0.3 },
        face: { y: 16 },
        flame: { tall: -0.62, wide: -0.4 },
      },
      steps: 26,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood }, time, walked }) {
    const step = Math.sin(walked / 8)
    const sway = Math.sin(time * 0.05)
    const isCalm = mood === "idle"
    return {
      skirt: { turn: isCalm ? step * 0.03 : 0 },
      trunk: { turn: isCalm ? sway * 0.05 : 0, tall: sway * 0.015 },
      face: { x: isCalm ? sway * 2 : 0 },
      farFoot: { turn: step * 0.3 },
      nearFoot: { turn: -step * 0.3 },
      flame: {
        tall: Math.sin(time * 0.33) * 0.1,
        wide: Math.sin(time * 0.24 + 1) * 0.07,
      },
    }
  },
  glow: { color: "#c85a2a", floor: "#ff9a4a" },
  splinters: [PINK, PALE, FLAME, DEEP_PINK, MOLTEN],
}
