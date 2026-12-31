import { dark, ember, type Glance, melt } from "../glass/melt"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"

/*
 * Its shell is a lamp: mulberry glass, with the light of its own candles in it.
 */
const PLUM = "#4c1470"
const MULBERRY = "#8e1f8a"
const ROSE = "#d23fa0"
const AMBER = "#ffb040"
const HONEY = "#ffd98a"
const WAX = "#fff3d6"
const FLAME = "#ffa92e"
const GOLD = "#ffc648"

const leg: Glass = [
  melt(
    [-9, -8, 10, -8, 12, 14, 24, 30, 24, 40, -8, 40, -6, 18],
    [
      [0, 0, PLUM],
      [4, 24, MULBERRY],
      [18, 36, ROSE, 1.1],
    ],
    { seams: [{ points: [-10, 22, 6, 20, 26, 32], widths: [1, 2.6, 1] }] },
  ),
]

const flame: Glass = [
  melt(
    [-11, 0, -10, -16, -2, -30, 2, -46, 2, -46, 7, -30, 11, -15, 9, 0, 0, 6],
    [
      [0, -2, "#fffbe0", 2],
      [0, -14, "#ffe27a", 1.9],
      [-6, -22, FLAME, 1.7],
      [6, -20, FLAME, 1.7],
      [2, -42, "#ff9a5a", 1.4],
    ],
    { outer: 0, soft: 5, milk: 0 },
  ),
]

/** Where the candles stand, and how tall they are. */
const CANDLES = [
  [-66, -84, 25],
  [-38, -112, 21],
  [0, -128, 20],
  [38, -116, 20],
  [64, -88, 25],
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
      shines: 0.3,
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

const face = (glance: Glance): Glass =>
  [36, 60].flatMap((x, i) =>
    ember(
      {
        x,
        y: -9 - i,
        a: 9,
        b: 9,
        inward: i === 0 ? 1 : -1,
        color: AMBER,
        heart: "#ffd45a",
      },
      glance,
    ),
  )

/** A window in its shell, with a ring of gold around it. */
const window = (x: number, y: number, r: number): Shape[] => [
  melt(
    ellipse(x, y, r, r * 1.08, 14),
    [
      [x + r * 0.5, y - r, "#ffe27a", 1.25],
      [x - r, y, GOLD, 1.1],
      [x, y + r, "#d8862a", 1],
    ],
    { outer: 4, way: [1, 0] },
  ),
  melt(
    ellipse(x, y, r * 0.6, r * 0.66, 12),
    [
      [x, y - r * 0.3, "#ffe27a", 1.7],
      [x - r, y + r, AMBER, 1.5],
      [x + r, y + r, AMBER, 1.5],
    ],
    { outer: 2.4, milk: 0 },
  ),
]

/** A beetle that carries lit candles on its back, and runs people over. */
export const candleback: FoeGlass = {
  scale: 0.475,
  parts: {
    ...Object.fromEntries(
      LEGS.map((x, i) => [`leg${i}`, { at: [x, -38], glass: leg } as const]),
    ),
    shell: {
      at: [-14, 0],
      hops: 0.4,
      glass: [
        melt(
          [
            -98, -28, -98, -72, -70, -112, -20, -136, 34, -127, 70, -94, 82,
            -56, 76, -24, 0, -15, -80, -16,
          ],
          [
            [-7, -64, "#ff8a4a", 1.25],
            [-52, -54, "#ee5a92", 1.1],
            [40, -58, "#ee5a92", 1.1],
            [-66, -92, ROSE, 1.05],
            [52, -90, ROSE, 1.05],
            [-88, -46, MULBERRY, 1],
            [74, -46, MULBERRY, 1],
            [-60, -20, PLUM, 0.95],
            [0, -18, MULBERRY, 1],
            [54, -22, PLUM, 0.95],
          ],
          {
            seams: [
              {
                points: [60, -112, 20, -92, -30, -88, -70, -66, -104, -28],
                widths: [1, 3.4, 3.6, 3, 1],
              },
              {
                points: [90, -52, 40, -30, -20, -36, -60, -30, -84, -10],
                widths: [1, 3.4, 3.6, 3, 1],
              },
            ],
            way: [-1, 0],
          },
        ),
        ...window(-52, -56, 14),
        ...window(40, -60, 14),
        ...window(-7, -64, 21),
        // Wax has run down it for years.
        melt(
          [
            -88, -82, -72, -116, -22, -147, 34, -137, 70, -98, 64, -78, 55, -80,
            47, -104, 38, -106, 33, -90, 28, -84, 21, -90, 14, -112, -2, -116,
            -12, -106, -16, -88, -24, -84, -30, -94, -34, -110, -44, -106, -50,
            -84, -56, -68, -65, -70, -69, -90, -78, -92, -82, -80,
          ],
          [
            [20, -134, "#ffffff", 1.25],
            [-30, -134, WAX, 1.2],
            [-70, -104, "#ffe6c0", 1.05],
            [62, -98, "#ffe6c0", 1.05],
            [-58, -72, HONEY, 1.1],
            [28, -88, HONEY, 1.1],
            [-24, -88, HONEY, 1.1],
          ],
          {
            seams: [
              {
                points: [48, -128, 14, -124, -28, -128, -66, -106],
                widths: [0.4, 2, 2, 0.4],
              },
            ],
            way: [1, 0],
            milk: 0.5,
            outer: 5.5,
          },
        ),
      ],
    },
    candles: {
      on: "shell",
      glass: CANDLES.map(([x, y, height]) =>
        melt(
          [
            x - 9,
            y + 12,
            x - 10,
            y - height + 5,
            x - 7,
            y - height,
            x + 7,
            y - height,
            x + 10,
            y - height + 6,
            x + 9,
            y + 12,
          ],
          [
            [x, y - height, "#fff0b8", 1.7],
            [x, y + 1, "#ffc066", 1.35],
            [x, y + 8, WAX, 1.1],
          ],
          { milk: 0.1, outer: 4.5, fades: [0, y - 6, 0, y + 9] },
        ),
      ),
    },
    ...flames,
    head: {
      at: [32, -58],
      late: 0.12,
      glass: [
        melt(
          [2, 8, 12, 24, 42, 33, 62, 22, 58, 6, 36, 14, 20, 0],
          [
            [10, 16, WAX, 1.1],
            [40, 26, "#ffffff", 1.15],
            [58, 16, HONEY, 1.1],
          ],
          { way: [1, 0] },
        ),
        melt(
          [-14, -20, 8, -38, 34, -42, 60, -28, 72, 0, 46, 20, 4, 20, -14, 2],
          [
            [14, -34, "#8a5ae0", 1.1],
            [48, -32, "#a880ff", 1.15],
            [-8, 0, PLUM, 0.95],
            [20, 16, PLUM, 0.95],
            [60, 8, "#6a3fc0", 1],
          ],
          {
            seams: [
              { points: [30, -46, 10, -28, 2, -4, 10, 26], widths: [1, 3, 1] },
            ],
          },
        ),
        dark([20, -14, 34, -26, 58, -24, 70, -8, 62, 4, 40, 4, 24, 0], {
          outer: 3,
        }),
        // Its horn, like a new moon.
        melt(
          [
            34, -34, 40, -58, 56, -76, 82, -88, 82, -88, 72, -66, 72, -48, 78,
            -34, 58, -24, 42, -26,
          ],
          [
            [78, -84, "#fff0a0", 1.4],
            [58, -66, "#ffd04a", 1.15],
            [44, -42, GOLD, 1.05],
            [64, -30, "#d8862a", 1],
          ],
          {
            seams: [
              { points: [48, -22, 54, -48, 78, -84], widths: [2.6, 2.4, 0.4] },
            ],
          },
        ),
      ],
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: face("calm"),
        windup: face("fierce"),
        strike: face("fierce"),
        rest: face("dazed"),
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
  splinters: [MULBERRY, WAX, GOLD, ROSE, FLAME],
  pool: { colors: ["#a83c78", "#c08428"], width: 110 },
}
