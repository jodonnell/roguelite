import type { Glass } from "../glass/paintPart"
import { creep, easeOut, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const WOOD = "#c8703a"
const DARK_WOOD = "#94482c"
const BAND = "#ffd45a"
const ROBE = "#4a58c8"
const DARK_ROBE = "#3540a0"
const WIG = "#fff4dc"
const LACE = "#e8f0ff"

const foot: Glass = [
  {
    points: [-12, 0, -13, -12, 5, -14, 18, -8, 20, 1],
    colors: ["#5a3040"],
  },
]

/** A row of curls down one side of its head, as judges have them. */
const curls: Glass = [0, 1, 2].map((i) =>
  disc(0, 6 + i * 17, 11 - i, 10, i % 2 ? "#f4dcb8" : WIG, {
    light: 1.1,
    outer: 3.6,
  }),
)

const EYES = {
  at: [
    [2, -26],
    [32, -26],
  ],
  size: 13,
} as const

const mouth = (a: number, b: number): Glass => [
  disc(20, -4, a, b, NIGHT, { light: 0.4, outer: 2.6 }),
]

/** A gavel that got tired of being held by others. */
export const gavelkind: FoeGlass = {
  scale: 0.6,
  parts: {
    farFoot: { at: [-20, 0], glass: foot },
    nearFoot: { at: [14, 0], glass: foot },
    robe: {
      at: [0, -8],
      hops: 0.2,
      glass: [
        {
          points: [
            -18, -66, -34, -34, -46, 2, -28, 8, -12, 0, 4, 8, 22, 0, 40, 8, 48,
            0, 34, -34, 20, -66,
          ],
          colors: [ROBE, DARK_ROBE],
          cut: (x, y) => Math.floor((x + y * 0.12 + 50) / 22),
        },
      ],
    },
    neck: {
      on: "robe",
      at: [2, -52],
      glass: [
        {
          points: [-10, 6, -9, -34, 10, -34, 11, 6],
          colors: [DARK_WOOD, WOOD],
          isSharp: true,
          cut: (_, y) => (y < -14 ? 0 : 1),
        },
      ],
    },
    lace: {
      on: "robe",
      at: [6, -56],
      late: 0.4,
      hangs: true,
      glass: [
        {
          points: [-9, -8, 11, -8, 15, 10, 8, 20, 3, 14, -4, 22, -12, 10],
          colors: [LACE],
          light: 1.1,
          outer: 3.4,
          cut: (x) => (x < 1 ? 0 : 1),
        },
      ],
    },
    head: {
      on: "neck",
      at: [0, -30],
      glass: [
        {
          // A barrel on its side.
          points: [-50, -46, 50, -46, 58, -20, 50, 10, -50, 10, -58, -20],
          colors: [WOOD, "#dc8446", DARK_WOOD],
          cut: (x, y) => (x < -26 ? 0 : x < 26 ? 1 : 2) + (y < -20 ? 0 : 3),
        },
        ...[-36, 46].map((x) => ({
          points: [x - 6, -49, x + 5, -49, x + 5, 13, x - 6, 13],
          colors: [BAND],
          isSharp: true,
          light: 1.15,
          outer: 4,
        })),
      ],
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "angry"),
        rest: eyes(EYES, "dazed"),
      },
    },
    mouth: {
      on: "head",
      looks: {
        idle: mouth(7, 2.6),
        windup: mouth(6, 6),
        strike: mouth(14, 11),
        rest: mouth(8, 4),
      },
    },
    wig: {
      on: "head",
      at: [-2, -46],
      late: 0.12,
      hops: 0.5,
      glass: [
        {
          points: [-46, 10, -44, -10, -24, -20, 4, -23, 30, -18, 44, -4, 42, 8],
          colors: [WIG, "#f4dcb8"],
          light: 1.1,
          cut: (x) => Math.floor((x + 46) / 23),
        },
      ],
    },
    curls: {
      on: "wig",
      at: [-38, 6],
      late: 0.6,
      hangs: true,
      glass: curls,
    },
  },
  poses: {
    idle: { pose: {} },
    // It draws itself up to its full height, and leans back.
    windup: {
      pose: {
        robe: { tall: 0.06, turn: -0.08 },
        neck: { tall: 0.1, turn: -0.22 },
        head: { turn: -0.16 },
        nearFoot: { x: 6 },
        farFoot: { x: -6 },
      },
      steps: 50,
      ease: creep,
    },
    // Down it comes: the whole of it is the handle.
    strike: {
      pose: {
        robe: { turn: 0.5, tall: -0.12, x: -6 },
        neck: { turn: 0.62, tall: 0.05 },
        head: { turn: 0.44 },
        nearFoot: { x: -8 },
        farFoot: { x: -12, turn: 0.3 },
      },
      steps: 5,
      ease: thump,
    },
    rest: {
      pose: {
        robe: { turn: 0.52, tall: -0.1, x: -6 },
        neck: { turn: 0.6, tall: 0.02 },
        head: { turn: 0.5 },
        wig: { x: 10, turn: 0.3 },
        nearFoot: { x: -8 },
        farFoot: { x: -12, turn: 0.2 },
      },
      steps: 8,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time }) {
    const sway = Math.sin(time * 0.05)
    const isCalm = mood === "idle"
    /** It pulls and pulls, but its head doesn't come out. */
    const tug = mood === "rest" ? Math.sin(moodSteps * 0.34) : 0
    return {
      robe: { turn: (isCalm ? sway * 0.03 : 0) - Math.max(0, tug) * 0.06 },
      neck: { turn: isCalm ? sway * 0.03 : 0, tall: Math.max(0, tug) * 0.1 },
      // It has always heard enough already.
      head: { turn: isCalm ? Math.sin(time * 0.05 + 1.2) * 0.07 : 0 },
      nearFoot: { turn: tug * 0.3 },
    }
  },
  splinters: [WOOD, ROBE, WIG, BAND, DARK_WOOD],
}
