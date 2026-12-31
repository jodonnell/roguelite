import { along, between, line, ring, spot, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import { limb } from "../glass/shapes"
import type { Glass, Shape } from "../glass/paintPart"
import { easeIn, creep } from "../pose"
import type { FoeGlass } from "./figure"
import { disc } from "./pieces"

const WINE = "#741a46"
const WINE_HIGH = "#d8584c"
const WINE_DEEP = "#2c0c48"
const GOLD = "#eaa632"
const GOLD_DEEP = "#7a2a3c"
const GOLD_HIGH = "#fff0a0"
const PAPER = "#f8e2b0"
const PAPER_DEEP = "#b8788a"
const PAPER_HIGH = "#fffbe6"
const RIBBON = "#ff7a96"
const NIGHT = "#1a0a2c"

const leather = { deep: WINE_DEEP, high: WINE_HIGH }
const gold = { deep: GOLD_DEEP, high: GOLD_HIGH }
const paper = { deep: PAPER_DEEP, high: PAPER_HIGH }

/** Pages that are its wings, spread out like a fan from 0, 0. */
const pages = (from: number, to: number, count: number, long: number): Glass =>
  Array.from({ length: count }, (_, i) => {
    const way = from + ((to - from) * i) / Math.max(1, count - 1)
    const far = long * (1 - 0.1 * i)
    const at = (part: number, aside = 0) => [
      Math.cos(way) * far * part - Math.sin(way) * aside,
      Math.sin(way) * far * part + Math.cos(way) * aside,
    ]
    return {
      points: limb(
        [...at(0), ...at(0.45), ...at(0.85), ...at(1)],
        [6, 20, 22, 11],
      ),
      colors: [PAPER],
      outer: 4.6,
      painted: {
        ...paper,
        round: 12,
        relief: 0.7,
        grain: way,
        strokes: [
          wash([...at(0), ...at(0.35)], 16, 0.35),
          line([...at(0.2), ...at(0.6, 2), ...at(0.92)], 3, {
            paint: "#8a5a7a",
            strength: 0.6,
          }),
        ],
      },
    }
  })

/** Its teeth are cut from its own pages. */
const teeth = (at: readonly number[], way: 1 | -1): Shape[] =>
  at.map((x, i) => ({
    points: [
      x - 14,
      way * -8,
      x + 14,
      way * -8,
      x + 4,
      way * (21 - (i % 2) * 5),
    ],
    colors: [PAPER],
    isSharp: true,
    light: 1.15,
    outer: 3.8,
    painted: paper,
  }))

/** Its one eye, set in gold. */
const eyeIn = (look: Look, pupil?: string): Glass => [
  disc(0, 0, 19.5, 20, GOLD, {
    outer: 4.4,
    light: 1.2,
    painted: {
      ...gold,
      round: 5,
    },
  }),
  ...lampEye(
    {
      x: 0,
      y: 0,
      size: 9.6,
      color: "#ffc23a",
      high: "#fff8c0",
      inward: 1,
      dark: NIGHT,
      pupil,
    },
    look,
  ),
]

/** A book that has grown teeth, and flies with its own pages. */
export const biter: FoeGlass = {
  scale: 0.46,
  trick: ["tongue"],
  parts: {
    body: { at: [-28, -52] },
    farWing: {
      on: "body",
      at: [2, -8],
      glass: pages(-1.45, -1.2, 1, 74),
      late: 0.5,
      points: -1.8,
    },
    nearWing: {
      on: "body",
      at: [-4, -6],
      glass: pages(-2.85, -1.75, 3, 67),
      late: 0.5,
      points: -2.4,
    },
    gullet: {
      on: "body",
      glass: [
        {
          points: [0, 0, 60, -36, 104, -56, 96, 0, 104, 56, 60, 36],
          colors: ["#4a1460"],
          light: 0.5,
          painted: { deep: NIGHT, high: "#7a2a8a" },
        },
      ],
    },
    // Its tongue is the ribbon that kept somebody's place.
    tongue: {
      on: "body",
      at: [16, 2],
      late: 0.25,
      bends: [0, -0.1, 0.08, 0.16],
      glass: [
        {
          points: [0, -8, 40, -10, 96, -11, 84, 0, 96, 11, 40, 10, 0, 8],
          colors: [RIBBON],
          isSharp: true,
          outer: 4.4,
          light: 1.05,
          painted: {
            deep: "#a02a7a",
            high: "#ffd0b8",
            relief: 0.5,
            grain: 0,
            strokes: [
              line([4, -4, 46, -5, 84, -6], 2.4, {
                paint: "#a83a74",
                strength: 0.7,
              }),
              line([4, 4, 46, 5, 84, 6], 2.4, {
                paint: "#a83a74",
                strength: 0.7,
              }),
            ],
          },
        },
      ],
    },
    lower: {
      on: "body",
      at: [0, 6],
      glass: [
        ...teeth([66, 102], -1),
        {
          points: [
            -8, 2, 60, 2, 124, 1, 129, 8, 127, 24, 122, 30, 60, 33, 4, 30,
          ],
          colors: [WINE],
          outer: 6,
          painted: {
            ...leather,
            round: 16,
            hatch: 0.1,
            strokes: [
              // The edges of its pages are gilt.
              line([4, 7, 64, 8, 128, 7], 6, {
                width: [6],
                paint: PAPER,
                strength: 1,
              }),
              line([4, 12, 64, 13, 130, 12], 2.4, { width: [2.4] }),
            ],
          },
        },
      ],
    },
    upper: {
      on: "body",
      at: [0, -6],
      glass: [
        ...teeth([48, 80, 111], 1),
        {
          points: [
            -8, -6, 0, -28, 56, -39, 122, -38, 131, -29, 129, -3, 60, -2,
          ],
          colors: [WINE],
          light: 1.08,
          outer: 6,
          painted: {
            ...leather,
            round: 20,
            hatch: 0.1,
            strokes: [
              line([4, -8, 64, -9, 130, -9], 6, {
                width: [6],
                paint: PAPER,
                strength: 1,
              }),
              line([4, -13, 64, -14, 131, -14], 2.4, { width: [2.4] }),
              // The tooling on its cover is all the gold that it could afford.
              line([106, -31, 124, -30, 126, -20, 110, -19, 106, -31], 2.6, {
                width: [2.6],
                paint: "#ffc85a",
              }),
              ...along([14, -22, 52, -27], 3, (x, y) =>
                spot(ring(x, y, 2.8).slice(0, 24), "#ffc85a"),
              ),
            ],
          },
        },
      ],
    },
    eye: {
      on: "upper",
      at: [76, -33],
      blinks: false,
      looks: {
        idle: eyeIn("sly"),
        windup: eyeIn("angry", "#e81c10"),
        strike: eyeIn("angry", "#e81c10"),
        rest: eyeIn("tired"),
      },
    },
    spine: {
      on: "body",
      glass: [
        {
          points: [12, -34, -12, -31, -25, 0, -12, 32, 12, 35, 20, 0],
          colors: [WINE],
          outer: 6,
          painted: {
            ...leather,
            round: 20,
            strokes: between(
              [-18, -14, 0, -17, 20, -14],
              [-18, 14, 0, 17, 20, 14],
              2,
              (points) =>
                line(points, 5, {
                  width: [5],
                  paint: "#e8a83a",
                  strength: 0.9,
                }),
            ),
          },
        },
      ],
    },
  },
  poses: {
    idle: {
      pose: {
        upper: { turn: -0.15 },
        lower: { turn: 0.13 },
        gullet: { tall: -0.74 },
        tongue: { wide: -0.25 },
      },
    },
    // It rears up, and shows all of its teeth.
    windup: {
      pose: {
        body: { x: -9, turn: -0.05 },
        upper: { turn: -0.26 },
        lower: { turn: 0.25 },
        gullet: { tall: -0.35 },
        nearWing: { turn: 0.55 },
        farWing: { turn: 0.5 },
        eye: { wide: 0.2, tall: 0.2 },
      },
      steps: 34,
      ease: creep,
    },
    strike: {
      pose: {
        body: { x: -9, turn: 0.02, wide: 0.1, tall: -0.1 },
        upper: { turn: -0.17 },
        lower: { turn: 0.13 },
        gullet: { tall: -0.55 },
        tongue: { wide: -0.1 },
        nearWing: { turn: -0.35, wide: -0.1 },
        farWing: { turn: -0.4 },
      },
      steps: 5,
    },
    // It hangs in the air with its mouth full of nothing.
    rest: {
      pose: {
        body: { turn: 0.02, x: -13 },
        upper: { turn: -0.06 },
        lower: { turn: 0.1 },
        gullet: { tall: -0.9 },
        nearWing: { turn: -0.3, tall: -0.12 },
        farWing: { turn: -0.3 },
      },
      steps: 16,
      ease: easeIn,
    },
  },
  stirs({ foe, time, ahead }) {
    const { mood } = foe
    const flap = Math.sin(time * (mood === "windup" ? 0.75 : 0.34))
    const calm = mood === "idle" ? 1 : 0.2
    const chew = Math.sin(time * 0.17) * 0.07 * calm
    // It snaps as it flies.
    const snap = mood === "strike" ? Math.sin(foe.moodSteps * 0.5) * 0.15 : 0
    const isAiming = mood === "windup" || mood === "strike"
    const aim = isAiming ? Math.atan2(foe.aimY, Math.abs(foe.aimX) || 1) : 0
    return {
      body: {
        y: Math.sin(time * 0.17 + 1) * 5 * calm,
        turn: aim * 0.1 + ahead * 0.012 * calm,
      },
      nearWing: { turn: flap * (mood === "rest" ? 0.12 : 0.34) },
      farWing: { turn: -flap * (mood === "rest" ? 0.1 : 0.3) },
      upper: { turn: chew + snap },
      lower: { turn: -chew - snap },
      gullet: { tall: -snap * 1.4 - chew * 2 },
    }
  },
  glow: { color: "#a03a6a", floor: "#ff9a8a" },
  splinters: [WINE, PAPER, WINE_HIGH, GOLD, PAPER_HIGH],
}
