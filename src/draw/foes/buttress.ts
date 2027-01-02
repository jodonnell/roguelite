import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const COPPER = "#d87a36"
const COPPER_DEEP = "#7c2648"
const COPPER_HIGH = "#ffc67c"
const HOOF = "#6a3464"
const STONE = "#5a72b8"
const STONE_DEEP = "#28206c"
const STONE_HIGH = "#b8dcff"
const HORN = "#ffe8b4"
const HORN_DEEP = "#94566e"
const HORN_HIGH = "#fffbe0"
const GOLD = "#f4b83a"
const NIGHT = "#1c0a34"
const ENGRAVED = "#5a1c48"

const copper = { deep: COPPER_DEEP, high: COPPER_HIGH }
const ivory = { deep: HORN_DEEP, high: HORN_HIGH }

const leg: Glass = [
  {
    points: [-13, -12, 14, -12, 12, 10, 11, 26, -9, 26, -10, 10],
    colors: [COPPER],
    painted: { ...copper, strokes: [wash([-12, -6, 14, -6], 14, 0.6)] },
  },
  {
    points: [-11, 21, 11, 21, 17, 40, -12, 40],
    colors: [HOOF],
    isSharp: true,
    painted: { deep: "#200a3c", high: "#d8a0d0" },
  },
]

/** Its brow is as flat as a shield, and this bright. */
const brow = (color: string, light: number): Glass => [
  {
    points: [-13, -54, 13, -51, 17, -4, 14, 43, -12, 50, -15, -2],
    colors: [color],
    isSharp: true,
    light,
    outer: 7,
    painted: {
      deep: "#a0442c",
      high: "#fff4a8",
      round: 9,
      strokes: [
        line([-8, -40, 8, -38], 3, { width: [3], strength: 0.7 }),
        line([-8, 36, 8, 32], 3, { width: [3], strength: 0.7 }),
        ...[-22, -2, 18].map((y) => spot(round(1, y, 4.4), ENGRAVED)),
      ],
    },
  },
]

const EYES = {
  at: [
    [-3, -5],
    [22, -5],
  ],
  size: 10,
  color: "#ffd04a",
  high: "#fffbd0",
  dark: NIGHT,
} as const

/** The horn goes once round, and is ribbed all the way. */
const CURL = [10, -6, -8, -24, -36, -31, -64, -21, -72, 2, -56, 22, -36, 12]
const ribs = (): Stroke[] =>
  along(CURL, 11, (x, y, way, i) => {
    const half = 17 - i * 0.7
    const [right, down] = [-Math.sin(way) * half, Math.cos(way) * half]
    const [on, over] = [Math.cos(way) * 4, Math.sin(way) * 4]
    return line(
      [x - right, y - down, x + on, y + over, x + right, y + down],
      3.4,
      { paint: "#8a4a62", strength: 0.75 },
    )
  })

const LEGS = [-52, -26, 14, 38]
const allLegs = (of: (i: number) => { turn?: number; x?: number }) =>
  Object.fromEntries(LEGS.map((_, i) => [`leg${i}`, of(i)]))

/** A bookend cast as a goat: its brow is a shield, and its back is not. */
export const buttress: FoeGlass = {
  scale: 0.59,
  trick: ["brow"],
  parts: {
    ...Object.fromEntries(
      LEGS.map((x, i) => [`leg${i}`, { at: [x, -38], glass: leg } as const]),
    ),
    body: {
      hops: 0.25,
      glass: [
        {
          // What holds the books up: a pillar, like those that hold up a church.
          points: [
            -82, -18, -80, -112, -84, -116, -62, -145, -42, -116, -46, -112,
            -44, -18,
          ],
          colors: [STONE],
          isSharp: true,
          light: 1.08,
          outer: 6.5,
          painted: {
            deep: STONE_DEEP,
            high: STONE_HIGH,
            round: 12,
            hatch: 0.12,
            strokes: [
              line([-84, -112, -62, -108, -42, -112], 3.4, { width: [3.4] }),
              // A blind window, with a pointed arch.
              spot(
                [-71, -44, -71, -80, -63, -97, -55, -80, -55, -44],
                "#28206c",
                { strength: 0.75 },
              ),
              line([-71, -44, -71, -80, -63, -97, -55, -80, -55, -44], 2.6, {
                width: [2.6],
                paint: "#d4ecff",
                strength: 0.7,
              }),
            ],
          },
        },
        {
          points: [
            -56, -92, -34, -106, 0, -108, 32, -102, 52, -80, 50, -44, 24, -24,
            -34, -24, -58, -42,
          ],
          colors: [COPPER],
          light: 1.08,
          outer: 6.5,
          inner: 3.4,
          cut: alongLines([14, -116, 0, -84, 4, -52, 18, -14]),
          painted: {
            ...copper,
            round: 30,
            hatch: 0.12,
            strokes: [
              // The head throws its shadow on its shoulder.
              wash([20, -96, 30, -66, 46, -46], 20, 0.35),
              ...between(
                [-44, -88, -50, -62, -36, -34],
                [-14, -98, -20, -64, -6, -32],
                3,
                (points) => line(points, 3, { paint: ENGRAVED, strength: 0.5 }),
              ),
            ],
          },
        },
      ],
    },
    tail: {
      on: "body",
      at: [-74, -84],
      late: 0.4,
      points: -2.4,
      isBehind: true,
      glass: [
        {
          points: [14, 8, -8, 6, -22, -12, -8, -14, 14, -6],
          colors: [HORN],
          painted: ivory,
        },
      ],
    },
    head: {
      at: [26, -92],
      nods: 0.05,
      late: 0.08,
      glass: [
        {
          points: [-22, -28, 10, -42, 42, -32, 48, 18, 34, 42, 10, 36, -12, 12],
          colors: [COPPER],
          light: 1.16,
          outer: 6.5,
          painted: {
            ...copper,
            round: 24,
            strokes: [
              // A long, serious face.
              line([14, 28, 24, 31, 38, 26], 3, { strength: 0.8 }),
              line([36, 14, 40, 18, 44, 14], 3, { strength: 0.8 }),
              wash([-14, 2, 4, 12, 10, 28], 12, 0.35),
            ],
          },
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
          points: [-13, -8, 15, -8, 12, 12, -4, 36, -10, 14],
          colors: [HORN],
          painted: {
            ...ivory,
            strokes: between(
              [-8, -6, -6, 12, -4, 30],
              [10, -6, 6, 12, -2, 30],
              3,
              (points) => line(points, 2.4, { paint: "#8a4a62" }),
            ),
          },
        },
      ],
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: lamps(EYES, "sly"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "angry", true),
        rest: lamps(EYES, "dazed"),
      },
    },
    ear: {
      on: "head",
      at: [-14, -14],
      late: 0.5,
      points: 2.6,
      glass: [
        {
          points: [4, -8, -20, -4, -34, 10, -16, 14, 4, 6],
          colors: [COPPER],
          painted: {
            ...copper,
            strokes: [line([-28, 8, -16, 3, 0, 0], 4, { strength: 0.6 })],
          },
        },
      ],
    },
    horn: {
      on: "head",
      at: [18, -26],
      glass: [
        {
          points: limb(CURL, [17, 17, 16, 14, 12, 9, 4]),
          colors: [HORN],
          light: 1.3,
          outer: 6.5,
          painted: { ...ivory, round: 13, strokes: ribs() },
        },
      ],
    },
    brow: {
      on: "head",
      at: [50, -4],
      looks: {
        idle: brow(GOLD, 1.25),
        windup: brow("#ff9a2e", 1.7),
        strike: brow("#ffd23a", 1.8),
        rest: brow("#8a6a7a", 0.7),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // It scrapes the floor with its head down.
    windup: {
      pose: {
        all: { x: -12 },
        body: { turn: 0.17, y: 10 },
        head: { x: -14, y: 36, turn: 0.46 },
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
      body: {
        tall: Math.sin(time * 0.06) * 0.015,
        y: mood === "idle" ? -Math.abs(Math.sin(pace)) * 2 : 0,
        turn: mood === "idle" ? Math.sin(pace) * 0.02 : 0,
      },
      head: {
        turn: Math.sin(time * 0.06 + 1) * 0.035 + sway * 0.16,
        // It is the heaviest of it, and goes down with each step.
        y:
          mood === "strike"
            ? Math.sin(pace * 2) * 3
            : mood === "idle"
              ? Math.sin(pace * 2 - 0.8) * 3
              : 0,
      },
      ...allLegs((i) => ({
        turn:
          (isStanding
            ? 0
            : Math.sin(pace + (i % 2) * Math.PI) *
              (mood === "strike" ? 0.7 : 0.4)) +
          // It paws with one hoof.
          (i === 3 ? scrape * 0.5 : 0),
      })),
    }
  },
  glow: { color: "#8a4a3a", floor: "#e89a5a" },
  splinters: [COPPER, STONE, HORN, GOLD, STONE_HIGH],
}
