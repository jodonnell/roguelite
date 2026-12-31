import type { Glass } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT, NO_LEAD } from "./pieces"

const PINK = "#f0708f"
const DEEP_PINK = "#c84478"
const PALE = "#ffc0d0"
const FLAME = "#ff9a2e"
const MOLTEN = "#ffc85a"

const flame = (out: string, light: number): Glass => [
  {
    points: [
      -16, -2, -17, -20, -6, -40, 2, -64, 10, -38, 19, -20, 15, -2, 0, 5,
    ],
    colors: [out],
    light,
    outer: NO_LEAD,
  },
  {
    points: [-7, -2, -7, -14, 1, -34, 8, -14, 7, -2, 0, 1],
    colors: ["#fff6c0"],
    light: 1.8,
    outer: NO_LEAD,
  },
]

const foot: Glass = [
  {
    points: [-13, 0, -14, -12, 4, -14, 17, -8, 20, 1],
    colors: [DEEP_PINK],
  },
]

const EYES = {
  at: [
    [-4, -10],
    [22, -10],
  ],
  size: 12,
  white: "#fff0d0",
} as const

const mouth = (a: number, b: number): Glass => [
  disc(12, 14, a, b, NIGHT, { light: 0.4, outer: 2.6 }),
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
            -40, -58, -58, -26, -64, 2, -50, 8, -40, -4, -26, 10, -10, 0, 6, 10,
            20, -2, 36, 10, 48, 0, 62, 4, 60, -24, 42, -58,
          ],
          colors: [PINK, DEEP_PINK],
          cut: (x, y) => Math.floor((x + y * 0.15 + 70) / 28),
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
            -42, 6, -40, -30, -34, -62, 0, -58, 36, -62, 42, -30, 44, 6, 0, 14,
          ],
          colors: [PINK, "#e85f86"],
          cut: (x, y) => (y < -28 ? 0 : 4) + (x < 4 ? 0 : 1),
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
            -34, 22, -32, -14, -18, -22, 14, -22, 34, -14, 36, 20, 0, 30,
          ],
          colors: ["#f5809c", PINK],
          cut: (x) => (x < -8 ? 0 : 1),
        },
      ],
    },
    // It runs over at the rim, and swings when it moves.
    drip: {
      on: "head",
      at: [-24, -8],
      late: 0.5,
      hangs: true,
      glass: [
        {
          points: [-10, -8, 10, -8, 8, 24, 10, 40, 0, 50, -10, 40, -7, 22],
          colors: [PALE],
          light: 1.1,
        },
      ],
    },
    face: { on: "trunk", at: [4, -30] },
    eyes: {
      on: "face",
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "angry"),
        rest: eyes(EYES, "shut"),
      },
    },
    mouth: {
      on: "face",
      looks: {
        idle: mouth(6, 4),
        windup: mouth(8, 11),
        strike: mouth(14, 12),
        rest: mouth(5, 7),
      },
    },
    pool: {
      on: "head",
      at: [0, -16],
      looks: {
        idle: [disc(0, 0, 33, 11, MOLTEN, { light: 1.2 })],
        windup: [
          disc(0, -5, 38, 18, "#ff8a2e", {
            light: 1.7,
            cut: (x) => Math.floor((x + 40) / 26),
          }),
        ],
        strike: [disc(0, 0, 33, 11, "#ff8a2e", { light: 1.6 })],
        rest: [disc(0, 3, 31, 8, DEEP_PINK, { light: 0.7 })],
      },
    },
    flame: {
      on: "head",
      at: [2, -20],
      late: 0.6,
      light: FLAME,
      looks: {
        idle: flame(FLAME, 1.6),
        windup: flame("#ff5a24", 1.8),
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
      steps: 22,
      ease: overshoot,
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
  splinters: [PINK, PALE, FLAME, DEEP_PINK, MOLTEN],
}
