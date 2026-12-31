import { fan } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { easeOut, creep } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NO_LEAD } from "./pieces"

const CRIMSON = "#c22a48"
const PLUM = "#6a3f9a"
const WAX = "#fff0c4"
const FLAME = "#ffa92e"
const GOLD = "#ffbe3a"
const LEAD = { outer: 7 }

const leg: Glass = [
  {
    points: [-9, -8, 10, -8, 14, 20, 20, 40, -7, 40, -5, 20],
    colors: ["#8a3a72"],
    ...LEAD,
  },
]

const flame: Glass = [
  {
    points: [-10, 0, -9, -15, -1, -42, 9, -16, 9, 0, 0, 5],
    colors: [FLAME],
    light: 1.7,
    outer: NO_LEAD,
  },
  {
    points: [-4, 0, -3, -9, 0, -20, 4, -9, 4, 0],
    colors: ["#fff6c0"],
    light: 1.8,
    outer: NO_LEAD,
  },
]

/** Where the candles stand, and how tall they are. */
const CANDLES = [
  [-66, -84, 16],
  [-38, -112, 14],
  [0, -128, 16],
  [38, -116, 12],
  [64, -88, 14],
] as const

const flames = Object.fromEntries(
  CANDLES.map(([x, y, height], i) => [
    `flame${i}`,
    {
      on: "shell",
      at: [x, y - height],
      isBehind: true,
      late: 0.55,
      light: FLAME,
      glass: flame,
    } as const,
  ]),
)
/** Every flame does the same, each a little in its own way. */
const allFlames = (of: (i: number) => { tall?: number; wide?: number }) =>
  Object.fromEntries(CANDLES.map((_, i) => [`flame${i}`, of(i)]))

/** Where its legs are, from back to front. */
const LEGS = [-78, -40, 14, 48]
const allLegs = (of: (i: number) => { turn?: number; x?: number }) =>
  Object.fromEntries(LEGS.map((_, i) => [`leg${i}`, of(i)]))

const EYES = {
  at: [
    [36, -10],
    [62, -12],
  ],
  size: 11,
  white: "#ffd23a",
} as const

/** A beetle that carries lit candles on its back, and runs people over. */
export const candleback: FoeGlass = {
  scale: 0.475,
  trick: [0, 1, 2, 3, 4].map((i) => `flame${i}`),
  parts: {
    ...Object.fromEntries(
      LEGS.map((x, i) => [`leg${i}`, { at: [x, -38], glass: leg } as const]),
    ),
    shell: {
      at: [-14, 0],
      hops: 0.4,
      glass: [
        {
          points: [
            -96, -30, -96, -74, -68, -114, -18, -136, 34, -126, 70, -92, 82,
            -54, 74, -24, 0, -16, -80, -18,
          ],
          colors: [CRIMSON],
          cut: fan(-8, -68, 6, [24, 58]),
          inner: 3.6,
          ...LEAD,
        },
        ...(
          [
            [-54, -54, 15],
            [42, -58, 15],
            [-8, -68, 21],
          ] as const
        ).flatMap(([x, y, r]) => [
          disc(x, y, r, r * 1.12, GOLD, { light: 1.15, outer: 4.4 }),
          disc(x, y, r * 0.45, r * 0.5, "#4a1038", { light: 0.6, outer: 2 }),
        ]),
        {
          // Wax has run down it for years.
          points: [
            -86, -86, -70, -116, -20, -146, 34, -136, 68, -98, 56, -86, 48,
            -104, 36, -108, 32, -86, 20, -84, 16, -112, -4, -116, -10, -96, -24,
            -94, -26, -112, -44, -106, -50, -80, -62, -78, -66, -96,
          ],
          colors: ["#ffedb8"],
          light: 1,
          outer: 6,
        },
      ],
    },
    candles: {
      on: "shell",
      isBehind: true,
      glass: CANDLES.map(([x, y, height]) => ({
        points: [
          x - 10,
          y + 26,
          x - 10,
          y - height,
          x + 10,
          y - height,
          x + 10,
          y + 26,
        ],
        colors: [WAX],
        isSharp: true,
        ...LEAD,
      })),
    },
    ...flames,
    head: {
      at: [32, -58],
      late: 0.12,
      glass: [
        {
          points: [2, 10, 12, 24, 42, 34, 62, 22, 58, 6, 36, 14, 20, 0],
          colors: [WAX],
          outer: 6,
        },
        {
          points: [-12, -22, 26, -40, 62, -24, 70, 4, 44, 22, 2, 20, -14, 0],
          colors: [PLUM],
          cut: (_, y) => (y < -8 ? 1 : 2),
          ...LEAD,
        },
        {
          points: [36, -32, 40, -62, 78, -88, 72, -58, 80, -38, 62, -20],
          colors: ["#ffc23a"],
          light: 1.1,
          outer: 6,
          cut: (x) => (x < 58 ? 0 : 1),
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
  },
  poses: {
    idle: { pose: {} },
    // It digs in, puts its horn down, and all of its candles flare up.
    windup: {
      pose: {
        all: { x: -14, turn: 0.1 },
        shell: { y: 6, turn: -0.06 },
        head: { x: -8, y: 18, turn: 0.42 },
        ...allFlames(() => ({ tall: 1.15, wide: 0.35 })),
        ...allLegs((i) => ({ turn: i < 2 ? 0.35 : -0.3 })),
      },
      steps: 32,
      ease: creep,
    },
    strike: {
      pose: {
        all: { turn: 0.05, x: -5, wide: 0.05, tall: -0.04 },
        head: { x: -6, y: 12, turn: 0.36 },
        ...allFlames(() => ({ tall: 0.75, wide: 0.1 })),
      },
      steps: 5,
    },
    // It lies flat on its belly, and its candles are all but out.
    rest: {
      pose: {
        shell: { y: 20 },
        head: { x: -21, y: 18, turn: 0.2 },
        ...allFlames(() => ({ tall: -0.62, wide: -0.35 })),
        ...allLegs((i) => ({ turn: i < 2 ? 0.95 : -0.95, x: i < 2 ? -8 : 8 })),
      },
      steps: 12,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked }) {
    const isCalm = mood === "idle"
    // Its feet would flicker if they kept up with its charge.
    const isCharging = mood === "strike"
    const pace = walked / (isCharging ? 28 : 9)
    const scrape = mood === "windup" ? Math.sin(moodSteps * 0.9) * 0.3 : 0
    const breath = Math.sin(time * (mood === "rest" ? 0.16 : 0.07))
    return {
      all: {
        turn: isCharging ? Math.cos(pace * 2) * 0.05 : 0,
        y: isCharging ? -Math.abs(Math.sin(pace)) * 14 : 0,
      },
      shell: { tall: breath * (mood === "rest" ? 0.035 : 0.015) },
      head: { turn: breath * 0.04, y: isCalm ? Math.sin(pace) * 2 : 0 },
      ...allLegs((i) => ({
        turn:
          mood === "rest"
            ? 0
            : Math.sin(pace + (i % 2) * Math.PI + i * 0.4) *
                (isCalm ? 0.3 : 0.55) *
                (mood === "windup" ? 0 : 1) +
              (i === 3 ? scrape : 0),
      })),
      ...allFlames((i) => ({
        tall: Math.sin(time * 0.31 + i * 2.1) * 0.13,
        wide: Math.sin(time * 0.23 + i * 1.3) * 0.08,
      })),
    }
  },
  splinters: [CRIMSON, WAX, GOLD, PLUM, FLAME],
}
