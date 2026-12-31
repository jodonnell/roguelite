import { along, between, line, ring, spot, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeIn, overshoot } from "../pose"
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

const INK = "#6a2ed0"
const ink = { deep: "#280c6a", high: "#d0a0ff" }

/**
 * A wing of pages that lie one over the other like feathers, from 0, 0 up and back:
 * the first is the longest, and all are written on.
 */
const wing = (count: number, long: number, from: number, to: number): Glass =>
  Array.from({ length: count }, (_, i) => {
    const part = count === 1 ? 0 : i / (count - 1)
    const way = from + (to - from) * part
    const far = long * (1 - 0.4 * part)
    const at = (along: number, aside: number) => [
      Math.cos(way) * far * along - Math.sin(way) * aside,
      Math.sin(way) * far * along + Math.cos(way) * aside,
    ]
    return {
      points: [
        ...at(0, 7),
        ...at(0.35, 17),
        ...at(0.78, 21),
        ...at(1.03, 13),
        ...at(0.93, -1),
        ...at(1, -13),
        ...at(0.6, -15),
        ...at(0, -7),
      ],
      colors: [PAPER],
      light: 1.12 - part * 0.12,
      outer: 4.6,
      painted: {
        ...paper,
        round: 12,
        relief: 0.7,
        grain: way,
        strokes: [
          wash([...at(0, 0), ...at(0.4, 0)], 20, 0.45, "#c85a7a"),
          line([...at(0.1, 0), ...at(0.5, 1), ...at(0.9, -1)], 3, {
            paint: "#8a4a7a",
            strength: 0.75,
          }),
          ...[0.45, 0.62, 0.79].map((along) =>
            line([...at(along, 6), ...at(along + 0.02, 15)], 2.6, {
              paint: "#7a3a8a",
              strength: 0.55,
            }),
          ),
        ],
      },
    }
  }).toReversed()

/** A corner that somebody has folded down, to find the place again. It listens. */
const ear = (color: string, cloth: typeof paper): Glass => [
  {
    points: [-11, 6, -15, -13, -24, -34, 0, -20, 12, -4, 11, 6],
    colors: [color],
    outer: 5,
    painted: {
      ...cloth,
      round: 9,
      strokes: [line([-2, 2, -7, -12, -16, -26], 3, { strength: 0.6 })],
    },
  },
]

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
  scale: 0.42,
  trick: ["tongue"],
  parts: {
    body: { at: [-23, -45] },
    // It steers with the ribbon that kept somebody's place.
    tail: {
      on: "body",
      at: [-14, 12],
      late: 0.75,
      bends: [2.8, 2.5, 2.9, 3.4],
      glass: [
        {
          points: [
            -4, -6, 13, -7, 28, -8, 40, -12, 34, 0, 40, 12, 28, 8, 13, 7, -4, 6,
          ],
          colors: [RIBBON],
          isSharp: true,
          outer: 4.4,
          light: 1.05,
          painted: { deep: "#a02a7a", high: "#ffd0b8", relief: 0.5, grain: 0 },
        },
      ],
    },
    farWing: {
      on: "body",
      at: [14, -22],
      glass: wing(3, 60, -1.3, -1.95),
      late: 0.35,
      points: -1.6,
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
    farEar: {
      on: "upper",
      at: [44, -36],
      isBehind: true,
      late: 0.4,
      glass: ear(PAPER, paper),
    },
    nearEar: {
      on: "upper",
      at: [18, -26],
      late: 0.45,
      glass: ear(WINE, leather),
    },
    // What it has drunk from a pot drips out of the corners of its mouth.
    drips: {
      on: "upper",
      glass: [
        {
          points: [
            40, -10, 70, -13, 120, -13, 122, -4, 116, 8, 111, -2, 100, 2, 95,
            21, 88, 3, 76, 0, 70, 12, 63, 1, 46, -1,
          ],
          colors: [INK],
          light: 1.25,
          outer: 3.2,
          painted: {
            ...ink,
            round: 7,
            strokes: [line([94, 0, 95, 14], 2.6, { paint: "#f0dcff" })],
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
        "rest stuck": eyeIn("wide"),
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
    nearWing: {
      on: "body",
      at: [-2, -20],
      glass: wing(4, 70, -1.9, -3.05),
      late: 0.4,
      points: -2.2,
    },
  },
  poses: {
    idle: {
      pose: {
        upper: { turn: -0.15 },
        nearWing: { turn: -0.24, wide: -0.14 },
        farWing: { tall: -0.1 },
        lower: { turn: 0.13 },
        gullet: { tall: -0.74 },
        tongue: { wide: -0.25 },
        drips: { tall: -1, wide: -1 },
      },
    },
    // It rears up, throws its wings back, and shows all of its teeth.
    windup: {
      pose: {
        body: { x: -4, turn: -0.1, wide: -0.06, y: 4 },
        upper: { turn: -0.33 },
        lower: { turn: 0.32 },
        gullet: { tall: -0.1 },
        tongue: { wide: -0.1 },
        nearWing: { turn: 0.42 },
        farWing: { turn: 0.35 },
        nearEar: { turn: -0.65 },
        farEar: { turn: -0.65 },
        tail: { turn: 0.5 },
        eye: { wide: 0.22, tall: 0.22 },
        drips: { tall: -1, wide: -1 },
      },
      steps: 30,
      ease: creep,
    },
    // As long and thin as a dart, with its wings laid back.
    strike: {
      pose: {
        body: { x: -9, turn: 0.02, wide: 0.14, tall: -0.18 },
        upper: { turn: -0.19 },
        lower: { turn: 0.16 },
        gullet: { tall: -0.5 },
        tongue: { wide: -0.1 },
        nearWing: { turn: -0.7, wide: -0.24, tall: -0.25 },
        farWing: { turn: -0.9, tall: -0.2 },
        nearEar: { turn: -1.0 },
        farEar: { turn: -1.0 },
        drips: { tall: -1, wide: -1 },
      },
      steps: 4,
    },
    // It hangs in the air with its mouth full of nothing.
    rest: {
      pose: {
        body: { turn: 0.06, x: -2, y: 10 },
        upper: { turn: 0 },
        lower: { turn: 0.2 },
        gullet: { tall: -0.75 },
        tongue: { turn: 0.5, wide: -0.15 },
        nearWing: { turn: -0.88, wide: -0.24 },
        farWing: { turn: -0.8, tall: -0.15 },
        nearEar: { turn: -1.15 },
        farEar: { turn: -0.9 },
        drips: { tall: -1, wide: -1 },
      },
      steps: 16,
      ease: easeIn,
    },
    // Its teeth are in the wall. The rest of it hangs from them.
    "rest stuck": {
      pose: {
        body: { turn: -0.2, x: 2, y: 4 },
        upper: { turn: 0.1 },
        lower: { turn: 0.12 },
        gullet: { tall: -0.95 },
        tongue: { wide: -0.6 },
        nearWing: { turn: -0.55 },
        farWing: { turn: -0.2 },
        nearEar: { turn: 0.3 },
        farEar: { turn: 0.3 },
        tail: { turn: -0.35 },
        eye: { wide: 0.2, tall: 0.2 },
        drips: { tall: -1, wide: -1 },
      },
      steps: 7,
      ease: overshoot,
    },
  },
  stirs({ foe, time, ahead }) {
    const { mood, moodSteps, attack, isInked } = foe
    const isStuck = mood === "rest" && attack === "stuck"
    const flap = Math.sin(
      time * (mood === "windup" ? 0.75 : isStuck ? 1 : 0.34),
    )
    const calm = mood === "idle" ? 1 : 0.2
    const chew = Math.sin(time * 0.17) * 0.07 * calm
    // It snaps as it flies.
    const snap = mood === "strike" ? Math.sin(moodSteps * 0.5) * 0.15 : 0
    const isAiming = mood === "windup" || mood === "strike"
    const aim = isAiming ? Math.atan2(foe.aimY, Math.abs(foe.aimX) || 1) : 0
    // Now and then it pulls with all its might, to get loose.
    const pull = isStuck ? Math.max(0, Math.sin(moodSteps * 0.16)) ** 3 : 0
    const wide = { idle: 0.36, windup: 0.16, strike: 0.05, rest: 0.13 }[mood]
    const beat = flap * (isStuck ? 0.1 + pull * 0.4 : wide)
    const drips = isInked ? 1.6 + Math.sin(time * 0.15) * 0.2 : 0
    const ear = Math.max(0, Math.sin(time * 0.043)) ** 24
    return {
      body: {
        y: Math.sin(time * 0.17 + 1) * 5 * calm - flap * 3 * calm,
        x: -pull * 7,
        turn: aim * 0.1 + ahead * 0.012 * calm + pull * 0.12,
      },
      nearWing: { turn: beat, tall: -Math.max(0, -flap) * 0.22 * calm },
      farWing: { turn: -beat * 0.8 },
      upper: { turn: chew + snap },
      lower: { turn: -chew - snap },
      gullet: { tall: -snap * 1.4 - chew * 2 },
      nearEar: { turn: -ear * 0.7 },
      farEar: { turn: ear * 0.4 },
      drips: { tall: drips, wide: isInked ? 1.12 : 0 },
    }
  },
  glow: { color: "#a03a6a", floor: "#ff9a8a" },
  splinters: [WINE, PAPER, WINE_HIGH, GOLD, PAPER_HIGH],
}
