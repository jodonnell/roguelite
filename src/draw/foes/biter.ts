import { between, line, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeIn, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc } from "./pieces"
import type { Foe } from "@/src/sim/foes/foe"

const WINE = "#74203a"
const WINE_HIGH = "#e89058"
const WINE_DEEP = "#2a0a46"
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
 * A wing that was once a few leaves of it: one fan of pages from 0, 0, and the first
 * of them is the longest. Each ends in a tip of its own, as feathers do.
 */
const wing = (count: number, long: number, from: number, to: number): Glass => {
  const step = (to - from) / (count - 1)
  const at = (way: number, far: number) => [
    Math.cos(way) * far,
    Math.sin(way) * far,
  ]
  const pages = Array.from({ length: count }, (_, i) => ({
    way: from + step * i,
    far: long * (1 - (0.24 * i) / (count - 1)),
  }))
  const side = Math.sign(step)
  return [
    {
      points: [
        ...at(from - side * 1.5, 9),
        ...at(from - side * 0.22, long * 0.55),
        ...pages.flatMap(({ way, far }) => [
          ...at(way - step * 0.16, far),
          ...at(way + step * 0.2, far * 0.97),
          ...at(way + step * 0.5, far * 0.84),
        ]),
        ...at(to + side * 0.7, long * 0.3),
        ...at(to + side * 1.5, 9),
      ],
      colors: [PAPER],
      light: 1.14,
      outer: 5.4,
      inner: 3.4,
      cut: (x, y) => {
        const way = Math.atan2(y, x)
        // Behind it, the way goes on from -PI to PI.
        const on = way > 1.2 ? way - Math.PI * 2 : way
        const part = Math.round((on - from) / step)
        return Math.max(0, Math.min(count - 1, part))
      },
      painted: {
        ...paper,
        round: 16,
        relief: 0.8,
        grain: from,
        strokes: [
          wash([0, 0, ...at((from + to) / 2, long * 0.34)], 40, 0.6, "#b0487a"),
          ...pages.flatMap(({ way, far }) =>
            [0.52, 0.68].map((along) =>
              line(
                [
                  ...at(way - step * 0.24, far * along),
                  ...at(way + step * 0.24, far * along),
                ],
                3.4,
                { paint: "#7a3a8a", strength: 0.5 },
              ),
            ),
          ),
        ],
      },
    },
  ]
}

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

/** Its teeth are torn from its own pages, and the foremost is the longest. */
const teeth = (at: readonly number[], way: 1 | -1, long: number): Shape[] =>
  at.map((x, i) => {
    const far = long * (0.66 + (0.34 * (i + 1)) / at.length)
    return {
      points: [x - 17, way * -9, x + 15, way * -9, x + 5, way * far],
      colors: [PAPER],
      isSharp: true,
      light: 1.2,
      outer: 4.4,
      painted: { ...paper, round: 8 },
    }
  })

/** Its one eye, a boss of gold on its cover with a lamp in it. */
const eyeIn = (look: Look, pupil?: string): Glass => [
  disc(0, 0, 25, 25, GOLD, {
    outer: 5,
    light: 1.2,
    painted: { ...gold, round: 7 },
  }),
  ...lampEye(
    {
      x: 0,
      y: 0,
      size: 12.6,
      color: "#ffc23a",
      high: "#fff8c0",
      inward: 1,
      dark: NIGHT,
      pupil,
    },
    look,
  ),
]

/** The block of its pages, seen from the side: what makes a book of two boards. */
const block = (at: number, points: readonly number[]): Shape => ({
  points,
  colors: [PAPER],
  light: 1.12,
  outer: 4.4,
  painted: {
    ...paper,
    round: 6,
    relief: 0.5,
    grain: 0,
    strokes: [-3, 2.5].map((by) =>
      line([2, at * 1.35 + by, 60, at * 1.4 + by, 120, at * 1.35 + by], 2.2, {
        paint: "#a85a78",
        strength: 0.6,
      }),
    ),
  },
})

/** Brass on a corner of its cover, as good as a beak. */
const corner = (points: readonly number[]): Shape => ({
  points,
  colors: [GOLD],
  light: 1.1,
  outer: 4,
  painted: { ...gold, round: 8 },
})

/** Its middle, about which it turns as it dives: so far ahead, and so far up. */
const MIDDLE = { x: 24, y: 67 }
/** It takes so long to bring its jaws round to the hero, and to level out. */
const TURNS_FOR = 14

/** How steeply it points down, with its jaws first. */
const diveOf = ({ mood, moodSteps, attack, aimX, aimY }: Foe) => {
  const part = Math.min(1, moodSteps / TURNS_FOR)
  // What it had missed it looks after for a moment, and then it is level again.
  const isStuck = attack === "stuck"
  const late = isStuck ? 1 : Math.max(0, 1 - moodSteps / 30)
  const much = { idle: 0, windup: part, strike: 1, rest: late }[mood]
  return Math.atan2(aimY, Math.abs(aimX) || 1) * much
}

/** A heavy book that has grown teeth, and flies with its own pages. */
export const biter: FoeGlass = {
  scale: 0.58,
  trick: ["tongue"],
  parts: {
    body: { at: [-34, -36] },
    // It steers with the ribbon that kept somebody's place.
    tail: {
      on: "body",
      at: [-8, 12],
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
      glass: wing(3, 64, -1.15, -2.05),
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
        ...teeth([64, 104], -1, 22),
        block(8, [-4, 4, 60, 3, 122, 4, 120, 18, 60, 19, -2, 18]),
        {
          points: [
            -12, 14, 58, 15, 122, 13, 133, 16, 130, 31, 118, 37, 56, 39, 0, 34,
          ],
          colors: [WINE],
          outer: 6,
          painted: { ...leather, round: 20, hatch: 0.1 },
        },
        corner([104, 12, 133, 13, 131, 33, 118, 38, 108, 27]),
      ],
    },
    upper: {
      on: "body",
      at: [0, -6],
      glass: [
        ...teeth([50, 84, 116], 1, 28),
        block(-8, [-4, -4, 60, -3, 124, -3, 124, -18, 60, -19, -4, -18]),
        {
          // The cover bulges over the eye, and ends in a snout.
          points: [
            -12, -14, -4, -34, 30, -46, 76, -50, 112, -43, 134, -31, 133, -14,
            60, -15,
          ],
          colors: [WINE],
          light: 1.1,
          outer: 6,
          painted: {
            ...leather,
            round: 24,
            hatch: 0.1,
            strokes: [
              line([8, -22, 24, -36, 50, -42], 3.4, {
                paint: "#ffc85a",
                strength: 0.8,
              }),
            ],
          },
        },
        corner([108, -42, 126, -38, 135, -29, 133, -12, 106, -14, 112, -27]),
      ],
    },
    nearEar: {
      on: "upper",
      at: [22, -30],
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
      at: [70, -37],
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
      glass: wing(4, 72, -2.05, -3.5),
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
        upper: { turn: -0.3 },
        lower: { turn: 0.32 },
        gullet: { tall: -0.1 },
        tongue: { wide: -0.1 },
        nearWing: { turn: 0.34 },
        farWing: { turn: 0.35 },
        nearEar: { turn: -0.65 },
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
        body: { x: -14, turn: 0.02, wide: 0.08, tall: -0.18 },
        upper: { turn: -0.19 },
        lower: { turn: 0.16 },
        gullet: { tall: -0.5 },
        tongue: { wide: -0.35 },
        nearWing: { turn: -0.7, wide: -0.24, tall: -0.25 },
        farWing: { turn: -0.9, tall: -0.2 },
        nearEar: { turn: -1.0 },
        drips: { tall: -1, wide: -1 },
      },
      steps: 4,
    },
    // It hangs in the air with its mouth full of nothing.
    rest: {
      pose: {
        body: { turn: 0.06, x: -14, y: 10 },
        upper: { turn: 0 },
        lower: { turn: 0.2 },
        gullet: { tall: -0.75 },
        tongue: { turn: 0.5, wide: -0.35 },
        nearWing: { turn: -0.88, wide: -0.24 },
        farWing: { turn: -0.8, tall: -0.15 },
        nearEar: { turn: -1.15 },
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
    const beats = time * (mood === "windup" ? 0.5 : isStuck ? 0.9 : 0.19)
    // Down in a stroke, and up again slowly, as it has a whole book to carry.
    const flap = Math.sin(beats + 0.55 * Math.sin(beats))
    const calm = mood === "idle" ? 1 : 0.2
    const chew = Math.sin(time * 0.17) * 0.07 * calm
    // It snaps as it flies.
    const snap = mood === "strike" ? Math.sin(moodSteps * 0.5) * 0.15 : 0
    const dive = diveOf(foe)
    // Now and then it pulls with all its might, to get loose.
    const pull = isStuck ? Math.max(0, Math.sin(moodSteps * 0.16)) ** 3 : 0
    const wide = { idle: 0.36, windup: 0.3, strike: 0.05, rest: 0.13 }[mood]
    const beat = flap * (isStuck ? 0.1 + pull * 0.4 : wide)
    const drips = isInked ? 1.6 + Math.sin(time * 0.15) * 0.2 : 0
    const ear = Math.max(0, Math.sin(time * 0.043)) ** 24
    return {
      all: {
        turn: dive,
        x: MIDDLE.x * (1 - Math.cos(dive)) - MIDDLE.y * Math.sin(dive),
        y: -MIDDLE.x * Math.sin(dive) - MIDDLE.y * (1 - Math.cos(dive)),
      },
      body: {
        // So heavy that each stroke of its wings is seen in all of it.
        y: -flap * 9 * calm,
        x: -pull * 7,
        turn: ahead * 0.012 * calm + pull * 0.16,
      },
      nearWing: { turn: beat, tall: -Math.max(0, -flap) * 0.22 * calm },
      farWing: { turn: -beat * 0.8 },
      upper: { turn: chew + snap },
      lower: { turn: -chew - snap },
      gullet: { tall: -snap * 1.4 - chew * 2 },
      nearEar: { turn: -ear * 0.7 },
      drips: { tall: drips, wide: isInked ? 1.12 : 0 },
    }
  },
  glow: { color: "#a03a6a", floor: "#ff9a8a" },
  splinters: [WINE, PAPER, WINE_HIGH, GOLD, PAPER_HIGH],
}
