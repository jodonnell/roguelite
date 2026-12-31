import {
  along,
  alongLines,
  between,
  line,
  ring,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { NO_LEAD } from "./pieces"

const SHELL = "#94204e"
const SHELL_LIGHT = "#f0603c"
const SHELL_DEEP = "#5c0c44"
const PLUM = "#4c2a86"
const WAX = "#f4dcae"
const WAX_DEEP = "#9a5a7a"
const FLAME = "#ffa92e"
const GOLD = "#eaa632"
const NIGHT = "#1a0a2c"
const LEAD = { outer: 7 }

const leg: Glass = [
  {
    points: [-9, -8, 10, -8, 14, 18, 9, 26, 22, 40, -8, 40, -3, 26, -7, 18],
    colors: ["#5c2a86"],
    ...LEAD,
    painted: {
      high: "#d08aff",
      strokes: [
        line([-8, 17, 3, 21, 14, 17], 3, { strength: 0.8 }),
        line([-6, 4, 2, 7, 12, 3], 2.4, { strength: 0.6 }),
      ],
    },
  },
]

const flame: Glass = [
  {
    points: [-9, 0, -10, -13, -2, -43, 9, -15, 9, -1, 0, 5],
    colors: ["#ff9a1e"],
    light: 1.7,
    outer: NO_LEAD,
    painted: {
      deep: "#ff5a0a",
      high: "#ffd84a",
      relief: 0.6,
      strokes: [
        wash([0, 0, 0, -10, -1, -22], 9, 0.95, "#fff3b0"),
        wash([0, 2, 0, -1], 8, 0.4, "#7a6aff"),
      ],
    },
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

/** Its eyes are two more lights, and only danger makes them red. */
const eyesIn = (look: Look, pupil?: string): Glass => [
  ...lampEye(
    {
      x: 33,
      y: -11,
      size: 10,
      color: "#ffc23a",
      high: "#fff8c0",
      inward: 1,
      dark: NIGHT,
      pupil,
    },
    look,
  ),
  ...lampEye(
    {
      x: 60,
      y: -12,
      size: 9,
      color: "#ffc23a",
      high: "#fff8c0",
      inward: -1,
      dark: NIGHT,
      pupil,
    },
    look,
  ),
]

/** A round window in its shell, with the light of a candle behind it. */
const roseWindow = (x: number, y: number, r: number): Shape[] => [
  {
    points: ring(x, y, r, r * 1.08).slice(0, 24),
    colors: [GOLD],
    outer: 5,
    painted: {
      high: "#fff0a0",
      strokes: along(ring(x, y, r * 0.86, r * 0.93), 12, (px, py) =>
        spot(ring(px, py, r * 0.075).slice(0, 24), "ink"),
      ),
    },
  },
  {
    points: ring(x, y, r * 0.68, r * 0.74).slice(0, 24),
    colors: ["#ff9a2e"],
    light: 1.5,
    outer: 3.4,
    painted: {
      deep: "#d04a1a",
      high: "#fff2a0",
      relief: 0.4,
      strokes: [
        wash([x, y, x + 1, y], r * 0.9, 0.45, "light"),
        // Six petals of stone.
        ...Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3 + 0.5).map(
          (turn) =>
            line(
              [
                x,
                y,
                x + Math.cos(turn) * r * 0.72,
                y + Math.sin(turn) * r * 0.76,
              ],
              r * 0.13,
              { width: [r * 0.13], strength: 0.95 },
            ),
        ),
        spot(ring(x, y, r * 0.2).slice(0, 24), "ink"),
      ],
    },
  },
]

/** A drop of wax, that has a light side. */
const drip = (x: number, from: number, to: number): Stroke[] => [
  wash([x - 4, from, x - 4, to], 5, 0.3),
  line([x + 3, from + 4, x + 3.5, to - 3], 3, {
    paint: "light",
    strength: 0.6,
  }),
]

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
          // Two wing cases, closed over a light: one large, one behind it.
          points: [
            -96, -30, -96, -74, -68, -114, -18, -136, 34, -126, 70, -92, 82,
            -54, 74, -24, 0, -16, -80, -18,
          ],
          colors: [SHELL],
          light: 1.08,
          cut: alongLines([104, -112, 66, -84, 60, -52, 66, -8]),
          inner: 4.4,
          ...LEAD,
          painted: {
            deep: SHELL_DEEP,
            high: SHELL_LIGHT,
            round: 58,
            hatch: 0.14,
            strokes: [
              // The candles shine down into it.
              wash(
                [-60, -84, -20, -100, 30, -96, 56, -76],
                34,
                0.22,
                "#ff8a3a",
              ),
              ...between(
                [-86, -84, -90, -56, -84, -24],
                [50, -106, 52, -64, 48, -20],
                8,
                (points) =>
                  line(points, 2.4, { paint: "#4a0a4c", strength: 0.55 }),
              ),
              // A border of small arches, like those of a chapel.
              line([-100, -36, -40, -31, 20, -30, 84, -38], 3, { width: [3] }),
              ...along([-92, -28, -40, -23, 20, -22, 78, -29], 13, (x, y) =>
                line(
                  [
                    x - 5,
                    y + 6,
                    x - 4,
                    y - 1,
                    x,
                    y - 5,
                    x + 4,
                    y - 1,
                    x + 5,
                    y + 6,
                  ],
                  2.2,
                  {
                    width: [2.2],
                    paint: "#ffcf6a",
                  },
                ),
              ),
            ],
          },
        },
        {
          // Wax has run down it for years.
          points: [
            -86, -86, -70, -116, -20, -146, 34, -136, 68, -98, 58, -84, 50, -98,
            40, -104, 34, -86, 24, -84, 18, -104, 4, -112, -8, -104, -14, -94,
            -24, -96, -30, -110, -42, -102, -48, -80, -60, -76, -66, -92, -76,
            -92,
          ],
          colors: [WAX],
          light: 1.1,
          outer: 6,
          painted: {
            deep: WAX_DEEP,
            high: "#fffbe4",
            round: 18,
            strokes: [
              ...drip(-55, -108, -80),
              ...drip(-19, -118, -98),
              ...drip(29, -114, -88),
              ...drip(58, -106, -88),
              wash([-60, -112, -20, -136, 30, -128], 8, 0.35, "light"),
              ...[-66, -38, 0, 38, 62].map((x, i) =>
                line(
                  [
                    x - 13,
                    [-96, -122, -136, -124, -96][i],
                    x,
                    [-92, -117, -131, -119, -92][i],
                    x + 13,
                    [-98, -122, -136, -122, -94][i],
                  ],
                  2.4,
                  { paint: "#a0647c", strength: 0.7 },
                ),
              ),
            ],
          },
        },
      ],
    },
    // What burns in it shines out over its shell.
    roses: {
      on: "shell",
      at: [-10, -62],
      light: FLAME,
      shine: 0.2,
      glass: [
        ...roseWindow(-46, 6, 17),
        ...roseWindow(46, 4, 15),
        ...roseWindow(0, -4, 25),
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
        painted: {
          deep: WAX_DEEP,
          high: "#fffbe4",
          strokes: [
            wash(
              [x - 8, y - height + 2, x + 8, y - height + 2],
              9,
              0.5,
              "#ffb84a",
            ),
          ],
        },
      })),
    },
    ...flames,
    head: {
      at: [32, -58],
      late: 0.12,
      glass: [
        {
          // Its jaws are of wax too.
          points: [2, 10, 12, 24, 42, 34, 62, 22, 58, 6, 36, 14, 20, 0],
          colors: [WAX],
          outer: 6,
          painted: {
            deep: WAX_DEEP,
            high: "#fffbe4",
            strokes: [line([12, 12, 26, 20, 44, 19, 58, 10], 3)],
          },
        },
        {
          points: [-12, -22, 26, -40, 62, -24, 70, 4, 44, 22, 2, 20, -14, 0],
          colors: [PLUM],
          ...LEAD,
          painted: {
            deep: "#140a38",
            high: "#c08aff",
            round: 20,
            strokes: [
              line([-8, 6, 14, 14, 42, 14, 66, 0], 2.6, { strength: 0.8 }),
              ...between(
                [4, -26, -4, -8, 0, 10],
                [16, -32, 8, -8, 12, 12],
                3,
                (points) => line(points, 2.4, { strength: 0.6 }),
              ),
              wash([20, 8, 48, 10, 62, 2], 6, 0.35, "light"),
            ],
          },
        },
        {
          // A horn like the snuffer that it fears.
          points: [36, -32, 40, -62, 78, -88, 72, -58, 80, -38, 62, -20],
          colors: [GOLD],
          light: 1.12,
          outer: 6,
          painted: {
            deep: "#7a2a3c",
            high: "#fff0a0",
            strokes: between(
              [36, -38, 50, -32, 72, -30],
              [58, -80, 66, -74, 76, -72],
              7,
              (points) => line(points, 2.6, { strength: 0.75 }),
            ),
          },
        },
      ],
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: eyesIn("calm"),
        windup: eyesIn("angry", "#e81c10"),
        strike: eyesIn("angry", "#e81c10"),
        rest: eyesIn("dazed"),
        asleep: eyesIn("shut"),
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
    // Its chin is on the floor, its feet are under it, and its candles are out.
    asleep: {
      pose: {
        shell: { y: 22, turn: 0.03 },
        head: { x: -4, y: 24, turn: 0.3 },
        ...allFlames(() => ({ tall: -0.94, wide: -0.8 })),
        ...allLegs((i) => ({ turn: i < 2 ? 1.1 : -1.1, x: i < 2 ? 6 : -6 })),
      },
      steps: 20,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, isAsleep }, time, walked }) {
    const isCalm = mood === "idle"
    // Its feet would flicker if they kept up with its charge.
    const isCharging = mood === "strike"
    const pace = walked / (isCharging ? 28 : 9)
    const scrape = mood === "windup" ? Math.sin(moodSteps * 0.9) * 0.3 : 0
    const glimmer = (Math.sin(time * 0.17) + Math.sin(time * 0.41)) * 0.012
    const breath = Math.sin(time * (mood === "rest" ? 0.16 : 0.07))
    // What is out doesn't flicker.
    const burns = isAsleep ? 0.1 : 1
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
      roses: { wide: glimmer, tall: glimmer },
      ...allFlames((i) => ({
        tall: Math.sin(time * 0.31 + i * 2.1) * 0.13 * burns,
        wide: Math.sin(time * 0.23 + i * 1.3) * 0.08 * burns,
      })),
    }
  },
  glow: { color: "#c86a1e", floor: "#ff9a3a" },
  splinters: [SHELL, WAX, GOLD, PLUM, FLAME],
}
