import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const COPPER = "#e07a4a"
const DARK_COPPER = "#b4543a"
const PALE_COPPER = "#ffb07a"
const TIN = "#a8c4cc"
const APRON = "#3a9ab0"
const GOLD = "#ffd45a"
const OIL = "#ff9ae0"

const foot: Glass = [
  {
    points: [-12, 0, -13, -13, 5, -15, 19, -8, 21, 1],
    colors: ["#4a4a7a"],
  },
]

const EYES = {
  at: [
    [2, -36],
    [28, -36],
  ],
  size: 13,
} as const

const mouth = (a: number, b: number): Glass => [
  disc(16, -14, a, b, NIGHT, { light: 0.4, outer: 2.6 }),
]

/** An oilcan with an apron, always in a hurry on behalf of others. */
export const slipsmith: FoeGlass = {
  scale: 0.62,
  parts: {
    farFoot: { at: [-20, 0], glass: foot },
    nearFoot: { at: [14, 0], glass: foot },
    lever: {
      at: [-40, -46],
      isBehind: true,
      glass: [
        {
          points: limb(
            [8, 16, -8, 8, -14, -10, -6, -28, 10, -34],
            [6, 6, 6, 6, 5],
          ),
          colors: [TIN],
        },
      ],
    },
    can: {
      at: [0, -10],
      hops: 0.35,
      glass: [
        {
          points: [
            -48, 0, -50, -22, -38, -52, -14, -84, 14, -84, 38, -52, 50, -22, 48,
            0, 0, 5,
          ],
          colors: [COPPER, PALE_COPPER, DARK_COPPER],
          cut: (x, y) => (y < -54 ? 0 : 4) + (x < -18 ? 2 : x < 20 ? 0 : 1),
        },
      ],
    },
    apron: {
      on: "can",
      glass: [
        {
          points: [-44, -20, 46, -20, 46, -2, 30, 6, 4, 8, -30, 6, -46, -2],
          colors: [APRON, "#2f7a98"],
          cut: (x) => Math.floor((x + 46) / 31),
        },
      ],
    },
    // It can't look past its own nose.
    nose: {
      on: "can",
      at: [8, -76],
      late: 0.16,
      points: -0.6,
      glass: [
        {
          points: limb(
            [-10, 6, 4, -14, 26, -26, 48, -22, 62, -10],
            [13, 11, 8, 6, 5],
          ),
          colors: [TIN, "#d4e6ea"],
          cut: (x) => Math.floor(x / 17),
        },
        disc(63, -8, 8, 8, GOLD, { light: 1.2, outer: 4 }),
      ],
    },
    drop: {
      on: "nose",
      at: [66, 2],
      late: 0.6,
      hangs: true,
      glass: [
        {
          points: [0, -8, 7, 6, 0, 13, -7, 6],
          colors: [OIL],
          light: 1.5,
          outer: 2.4,
        },
      ],
    },
    eyes: {
      on: "can",
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "wide"),
        rest: eyes(EYES, "dazed"),
      },
    },
    mouth: {
      on: "can",
      looks: {
        idle: mouth(8, 3),
        windup: mouth(6, 6),
        strike: mouth(12, 9),
        rest: mouth(9, 8),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // It pumps itself up, and its nose goes back.
    windup: {
      pose: {
        can: { wide: 0.12, tall: -0.12, turn: -0.12 },
        nose: { turn: -0.5, x: -8 },
        lever: { x: -6, turn: -0.35 },
        drop: { tall: 0.8, wide: 0.5 },
      },
      steps: 40,
      ease: creep,
    },
    strike: {
      pose: {
        can: { wide: -0.1, tall: 0.1, turn: 0.1 },
        nose: { turn: 0.22, wide: 0.06 },
        lever: { x: 4, turn: 0.35 },
        drop: { tall: -1, wide: -1 },
      },
      steps: 5,
      ease: overshoot,
    },
    // It has slipped too, and sits there.
    rest: {
      pose: {
        can: { turn: -0.34, y: 8, x: -4, wide: 0.05, tall: -0.08 },
        nose: { turn: 0.55 },
        farFoot: { turn: -0.9, x: 26, y: -2 },
        nearFoot: { turn: -0.9, x: 14, y: -2 },
        drop: { tall: -0.4, wide: -0.4 },
      },
      steps: 9,
      ease: overshoot,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked }) {
    const step = Math.sin(walked / 7)
    const sway = Math.sin(time * 0.09)
    const isCalm = mood === "idle"
    const pump = mood === "windup" ? Math.sin(moodSteps * 0.45) : 0
    return {
      farFoot: { turn: isCalm ? step * 0.55 : 0 },
      nearFoot: { turn: isCalm ? -step * 0.55 : 0 },
      can: {
        turn: isCalm ? step * 0.05 : 0,
        tall: sway * 0.015 + pump * 0.04,
      },
      nose: { turn: isCalm ? sway * 0.05 : 0 },
      lever: { turn: pump * 0.2 },
      drop: { tall: isCalm ? ((time % 90) / 90) * 0.7 - 0.4 : 0 },
    }
  },
  splinters: [COPPER, TIN, APRON, OIL, GOLD],
}
