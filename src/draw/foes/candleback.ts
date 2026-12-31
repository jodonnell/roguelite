import { type Gem, gem } from "../glass/jewel"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { RAGE, type Stare, stare } from "../glass/stares"
import { HOLLOW, lit, RAMPS } from "../glass/stones"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { NO_LEAD } from "./pieces"

/** The light of its candles falls down into it. */
const SHELL: Gem = { ramp: RAMPS.ember, heart: [-6, -112, 78, 0.62], bevel: 8 }
const HEM: Gem = { ramp: RAMPS.ember, light: 0.36, bevel: 5 }
const WAX: Gem = {
  ramp: RAMPS.pearl,
  style: "dome",
  round: 0.4,
  heart: [-6, -140, 60, 0.4],
}
const CANDLE: Gem = { ramp: RAMPS.pearl, light: 0.62, bevel: 4 }
const GOLD: Gem = { ramp: RAMPS.gold, bevel: 4, isPlain: true }
const PANE: Gem = {
  ...lit(RAMPS.amber, 0.46),
  style: "table",
  bevel: 2,
  shine: 0.7,
  glow: 0.4,
}
const HEAD: Gem = { ramp: RAMPS.amethyst, light: 0.42, bevel: 7 }
const HORN: Gem = { spark: [68, -66], ramp: RAMPS.topaz, light: 0.62, bevel: 6 }
const JAW: Gem = { ramp: RAMPS.pearl, light: 0.5, bevel: 5 }
const LEG: Gem = { ramp: RAMPS.amethyst, light: 0.34, bevel: 5 }
const FLAME = "#ffa92e"

const leg: Glass = [
  gem([-9, -8, 10, -8, 14, 20, 20, 40, -7, 40, -5, 20], LEG, { outer: 7 }),
]

const flame: Glass = [
  gem(
    [-10, 0, -9, -15, -1, -42, 9, -16, 9, 0, 0, 5],
    { ...lit(RAMPS.amber, 0.42), heart: [0, -6, 15, 0.75], glow: 0.9 },
    { outer: NO_LEAD },
  ),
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

const eyes = (mood: Stare) =>
  stare(
    {
      at: [
        [37, -9],
        [60, -9],
      ],
      across: 9.5,
      down: 10.5,
      rage: RAGE,
    },
    mood,
  )

/** Two wings that open from the top, and the shield behind its head. */
const plates = (x: number, y: number) => {
  const down = (y + 140) / 110
  return x < -10 - down * 42 ? 0 : x < 24 + down * 26 ? 1 : 2
}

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
        gem(
          [
            -96, -30, -96, -74, -68, -114, -18, -136, 34, -126, 70, -92, 82,
            -54, 74, -24, 0, -16, -80, -18,
          ],
          SHELL,
          { cut: plates, inner: 4, outer: 7 },
        ),
        // Small stones all along its edge.
        gem(
          [
            -98, -42, -60, -36, -8, -33, 40, -35, 81, -44, 76, -21, 0, -13, -83,
            -15,
          ],
          HEM,
          { cut: (x) => Math.floor((x + 98) / 22), inner: 3.4, outer: 6 },
        ),
        // Windows, behind which it burns.
        ...(
          [
            [-55, -62, 12],
            [47, -64, 12],
            [-8, -70, 19],
          ] as const
        ).flatMap(([x, y, r]) => [
          gem(ellipse(x, y, r + 5, r * 1.1 + 5, 14), GOLD, { outer: 4.4 }),
          gem(ellipse(x, y, r * 0.86, r * 0.95, 14), PANE, {
            outer: 3,
            inner: 2.6,
            cut: (at, down) => (at < x ? 0 : 1) + (down < y ? 0 : 2),
          }),
        ]),
        // Wax has run down it for years.
        gem(
          [
            -86, -86, -70, -116, -20, -146, 34, -136, 68, -98, 56, -86, 48,
            -104, 36, -108, 32, -86, 20, -84, 16, -112, -4, -116, -10, -96, -24,
            -94, -26, -112, -44, -106, -50, -80, -62, -78, -66, -96,
          ],
          WAX,
          { outer: 6 },
        ),
      ],
    },
    candles: {
      on: "shell",
      isBehind: true,
      glass: CANDLES.map(([x, y, height]) =>
        gem(
          [
            x - 10,
            y + 26,
            x - 10,
            y - height,
            x + 10,
            y - height,
            x + 10,
            y + 26,
          ],
          CANDLE,
          { isSharp: true, outer: 7 },
        ),
      ),
    },
    ...flames,
    head: {
      at: [32, -58],
      late: 0.12,
      glass: [
        gem([2, 10, 12, 24, 42, 34, 62, 22, 58, 6, 36, 14, 20, 0], JAW, {
          outer: 6,
        }),
        gem([-12, -22, 26, -40, 62, -24, 70, 4, 44, 22, 2, 20, -14, 0], HEAD, {
          outer: 7,
        }),
        // It looks out of a slit, as out of a helm.
        gem([22, -10, 36, -23, 62, -23, 72, -8, 64, 5, 34, 6], HOLLOW, {
          outer: 4,
        }),
        gem([36, -32, 40, -62, 78, -88, 72, -58, 80, -38, 62, -20], HORN, {
          outer: 6,
          cut: (x, y) => (x * 0.5 - y < 62 ? 0 : x * 0.5 - y < 88 ? 1 : 2),
        }),
      ],
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: eyes("calm"),
        windup: eyes("fierce"),
        strike: eyes("fierce"),
        rest: eyes("dazed"),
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
  splinters: ["#a8286e", "#fff0cf", "#ffd35a", "#6128ac", FLAME],
}
