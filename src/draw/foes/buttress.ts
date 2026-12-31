import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeOut, creep } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes } from "./pieces"

const BRASS = "#d9983a"
const DARK_BRASS = "#a8692c"
const GOLD = "#ffd45a"
const SLATE = "#6f8fb0"
const HORN = "#fff0c4"

const leg: Glass = [
  {
    points: [-10, -6, 12, -6, 10, 22, 14, 40, -10, 40, -8, 20],
    colors: [DARK_BRASS],
    cut: (_, y) => (y < 26 ? 0 : 1),
  },
]

/** Its brow is as flat as a shield, and this bright. */
const brow = (color: string, light: number): Glass => [
  {
    points: [-13, -54, 14, -50, 16, 42, -12, 50],
    colors: [color],
    isSharp: true,
    light,
    outer: 7,
    cut: (_, y) => Math.floor((y + 54) / 27),
  },
  ...[-36, -4, 28].map((y) =>
    disc(2, y, 5, 5, DARK_BRASS, { outer: 2, light: 0.8 }),
  ),
]

const EYES = {
  at: [
    [-4, -14],
    [22, -14],
  ],
  size: 11,
} as const

const LEGS = [-52, -26, 14, 38]
const allLegs = (of: (i: number) => { turn?: number; x?: number }) =>
  Object.fromEntries(LEGS.map((_, i) => [`leg${i}`, of(i)]))

/** A bookend cast as a goat: its brow is a shield, and its back is not. */
export const buttress: FoeGlass = {
  scale: 0.59,
  trick: ["brow"],
  parts: {
    tail: {
      at: [-58, -78],
      late: 0.4,
      points: -2.4,
      glass: [
        { points: [0, 8, -20, 0, -30, -18, -12, -14, 6, -6], colors: [HORN] },
      ],
    },
    ...Object.fromEntries(
      LEGS.map((x, i) => [`leg${i}`, { at: [x, -38], glass: leg } as const]),
    ),
    body: {
      hops: 0.25,
      glass: [
        {
          // The slab that once held books up.
          points: [-78, -146, -46, -146, -46, -18, -78, -18],
          colors: [SLATE, "#5f7ba0"],
          isSharp: true,
          cut: (_, y) => Math.floor(y / 32),
        },
        {
          points: [
            -56, -90, -20, -104, 24, -100, 48, -78, 46, -40, 20, -26, -34, -26,
            -56, -42,
          ],
          colors: [BRASS, "#c98a34"],
          cut: (x, y) => (y < -64 ? 0 : 4) + Math.floor((x + 60) / 38),
        },
      ],
    },
    head: {
      at: [26, -92],
      late: 0.08,
      glass: [
        {
          points: [-20, -30, 14, -40, 42, -30, 46, 20, 30, 40, 8, 32, -14, 8],
          colors: ["#e8aa48"],
          cut: (_, y) => (y < 2 ? 0 : 1),
        },
      ],
    },
    beard: {
      on: "head",
      at: [22, 34],
      late: 0.6,
      hangs: true,
      isBehind: true,
      glass: [
        {
          points: [-12, -8, 14, -8, 10, 14, -4, 34, -8, 14],
          colors: [HORN],
          cut: (x) => (x < 0 ? 0 : 1),
        },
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
    ear: {
      on: "head",
      at: [-14, -14],
      late: 0.5,
      points: 2.6,
      glass: [
        { points: [4, -8, -20, -4, -34, 10, -16, 14, 4, 6], colors: [BRASS] },
      ],
    },
    horn: {
      on: "head",
      at: [18, -26],
      glass: [
        {
          points: limb(
            [8, 6, -8, -22, -36, -36, -64, -26, -72, 0, -56, 20, -38, 12],
            [15, 15, 14, 12, 10, 8, 4],
          ),
          colors: [HORN, "#ffdf9a"],
          outer: 6,
          cut: (x, y) =>
            Math.floor((Math.atan2(y + 6, x + 40) + Math.PI) / 0.62),
        },
      ],
    },
    brow: {
      on: "head",
      at: [50, -4],
      looks: {
        idle: brow(GOLD, 1.15),
        windup: brow("#ff9a2e", 1.7),
        strike: brow("#ffd23a", 1.8),
        rest: brow("#8a7a6a", 0.6),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // It scrapes the floor with its head down.
    windup: {
      pose: {
        all: { x: -6 },
        body: { turn: 0.12, y: 8 },
        head: { x: -10, y: 30, turn: 0.32 },
        ...allLegs((i) => ({ turn: i < 2 ? -0.3 : 0.25 })),
      },
      steps: 38,
      ease: creep,
    },
    strike: {
      pose: {
        all: { turn: 0.05, x: -4 },
        body: { turn: 0.08, wide: 0.06 },
        head: { x: 4, y: 18, turn: 0.12 },
      },
      steps: 5,
    },
    rest: {
      pose: {
        body: { turn: -0.05, y: 6 },
        head: { x: -30, y: 30, turn: 0.42 },
        ...allLegs((i) => ({ turn: i < 2 ? 0.3 : -0.35 })),
      },
      steps: 14,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked }) {
    // Its hooves would flicker if they kept up with its ram.
    const isRamming = mood === "strike"
    const pace = walked / (isRamming ? 30 : 11)
    const isStanding = mood === "windup" || mood === "rest"
    const scrape = mood === "windup" ? Math.sin(moodSteps * 0.5) : 0
    const sway = mood === "rest" ? Math.sin(time * 0.13) : 0
    return {
      all: {
        turn: sway * 0.04 + (isRamming ? Math.cos(pace * 2) * 0.05 : 0),
        y: isRamming ? -Math.abs(Math.sin(pace)) * 8 : 0,
      },
      body: { tall: Math.sin(time * 0.06) * 0.012 },
      head: {
        turn: Math.sin(time * 0.06 + 1) * 0.03 + sway * 0.16,
        y: mood === "strike" ? Math.sin(pace * 2) * 3 : 0,
      },
      ...allLegs((i) => ({
        turn:
          (isStanding
            ? 0
            : Math.sin(pace + (i % 2) * Math.PI) *
              (mood === "strike" ? 0.7 : 0.32)) +
          // It paws with one hoof.
          (i === 3 ? scrape * 0.5 : 0),
      })),
    }
  },
  splinters: [BRASS, SLATE, HORN, GOLD, DARK_BRASS],
}
