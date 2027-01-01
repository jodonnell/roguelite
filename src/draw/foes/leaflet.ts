import { line, type Stroke, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { easeOut, creep } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, NO_LEAD } from "./pieces"

const CREAM = "#f6d890"
const CREAM_HIGH = "#fffae0"
const CREAM_DEEP = "#b0603e"
const AMBER = "#e8a04a"
const AMBER_HIGH = "#ffe8a0"
const AMBER_DEEP = "#8a3450"
const INK = "#3a1c78"
const NIGHT = "#1c0e40"

/** A line of writing that nobody can read: words, some of them long. */
const written = (y: number, words: readonly (readonly [number, number])[]) =>
  words.map(([from, to]): Stroke =>
    line([from, y + 1.5, (from + to) / 2, y - 1.8, to, y + 1], 3.4, {
      width: [2.4, 3.6, 2.6],
      paint: INK,
      strength: 0.75,
    }),
  )

const leg: Glass = [
  {
    points: [-5, -4, 6, -4, 6, 10, 15, 16, 14, 22, -6, 22],
    colors: ["#5a34a8"],
    outer: 4.4,
    painted: { high: "#b88aff" },
  },
]

/** An arm torn from its own margin, from 0, 0 down. */
const arm: Glass = [
  {
    points: [
      -5, -4, 5, -4, 6, 7, 5, 15, 10, 21, 3, 20, 0, 26, -3, 20, -9, 20, -5, 14,
      -6, 6,
    ],
    colors: [AMBER],
    outer: 4.4,
    painted: { deep: AMBER_DEEP, high: AMBER_HIGH, round: 6 },
  },
]

/** A tongue of fire that stands on 0, 0. */
const flame = (high: number, wide: number): Glass => [
  {
    points: [
      -wide,
      2,
      -wide * 1.1,
      -high * 0.3,
      -wide * 0.3,
      -high * 0.62,
      wide * 0.1,
      -high,
      wide * 0.6,
      -high * 0.55,
      wide * 1.1,
      -high * 0.28,
      wide,
      2,
    ],
    colors: ["#ff9a1e"],
    light: 1.75,
    outer: NO_LEAD,
    painted: {
      deep: "#ff6a0a",
      high: "#ffe04a",
      relief: 0.6,
      strokes: [wash([0, 0, 0, -high * 0.45], wide, 0.9, "#fff0a0")],
    },
  },
]

/** Where a page has burnt away, from its upper edge down. */
const charred = (points: readonly number[]): Glass => [
  {
    points,
    colors: ["#2a1420"],
    light: 0.55,
    outer: NO_LEAD,
    painted: {
      high: "#7a3a2a",
      strokes: [line(points.slice(4), 2.6, { width: [2.6], paint: "#ff9a2e" })],
    },
  },
]

const eyesIn = (look: Look, pupil?: string): Glass =>
  ([1, -1] as const).flatMap((inward) =>
    lampEye(
      {
        x: 24 - inward * 14,
        y: -33,
        size: 10.5,
        color: "#ffc23a",
        high: "#fff8c0",
        inward,
        pupil,
      },
      look,
    ),
  )

const GONE = { tall: -1, wide: -1 }
/** None of its fire is seen until it burns. */
const UNBURNT = {
  leftChar: GONE,
  rightChar: GONE,
  leftFlame: GONE,
  middleFlame: GONE,
  rightFlame: GONE,
}

/** A loose page that hops after whoever tore it out. */
export const leaflet: FoeGlass = {
  scale: 0.56,
  trick: ["corner"],
  parts: {
    farLeg: { at: [-14, -22], glass: leg },
    nearLeg: { at: [10, -22], glass: leg },
    page: { at: [0, -14] },
    // It was torn out in a hurry, and a strip of the next page came along.
    tail: {
      on: "page",
      at: [-20, -14],
      late: 0.7,
      bends: [2.7, 3.2, 3.9],
      glass: [
        {
          points: [-3, -6, 9, -7, 18, -5, 24, -6, 22, 5, 15, 7, 8, 5, -3, 6],
          colors: [AMBER],
          isSharp: true,
          outer: 4.4,
          painted: { deep: AMBER_DEEP, high: AMBER_HIGH, grain: 0 },
        },
      ],
    },
    farArm: {
      on: "page",
      at: [54, -20],
      isBehind: true,
      late: 0.5,
      points: 1.6,
      glass: arm,
    },
    left: {
      on: "page",
      late: 0.3,
      points: Math.PI,
      glass: [
        {
          // This edge was in the book.
          points: [
            6, -46, -20, -50, -50, -56, -58, -45, -50, -37, -57, -27, -48, -19,
            -52, -7, -30, -1, 4, 0,
          ],
          colors: [AMBER],
          isSharp: true,
          outer: 6.5,
          painted: {
            deep: AMBER_DEEP,
            high: AMBER_HIGH,
            round: 14,
            relief: 0.6,
            grain: 0,
            strokes: [
              ...written(-38, [[-44, -20]]),
              ...written(-25, [[-44, -20]]),
              // The sheet before it throws its shadow on it.
              wash([-8, -48, -10, 0], 16, 0.55),
            ],
          },
        },
      ],
    },
    right: {
      on: "page",
      late: 0.15,
      points: 0,
      glass: [
        {
          // Its foot has curled up, as paper does that was wet once.
          points: [
            -12, -52, 14, -57, 42, -56, 60, -50, 57, -30, 59, -8, 66, 2, 56, 7,
            44, 1, 20, 3, -10, 1, -14, -24,
          ],
          colors: [CREAM],
          light: 1.14,
          outer: 6,
          painted: {
            deep: CREAM_DEEP,
            high: CREAM_HIGH,
            round: 18,
            relief: 0.7,
            grain: 0,
            strokes: [
              wash([-10, -48, -12, -24, -8, 0], 10, 0.3),
              wash([44, 0, 54, 2, 60, 2], 7, 0.5),
              ...written(-5, [
                [-4, 7],
                [41, 52],
              ]),
            ],
          },
        },
      ],
    },
    // The corner that somebody folded down stands up like an ear.
    flap: {
      on: "right",
      at: [52, -50],
      late: 0.35,
      points: -1,
      glass: [
        {
          points: [-17, 1, -7, -13, 7, -19, 8, 5, 2, 10],
          colors: ["#fff0c0"],
          isSharp: true,
          outer: 4,
          painted: { deep: CREAM_DEEP, high: "#fffbe8" },
        },
      ],
    },
    corner: {
      on: "left",
      at: [-54, -44],
      late: 0.2,
      points: -2.2,
      glass: [
        {
          points: [11, -3, -5, -13, -9, 10],
          colors: ["#fff0c0"],
          isSharp: true,
          outer: 4,
          painted: { deep: AMBER_DEEP, high: "#fffbe8" },
        },
      ],
    },
    // Its eyes look out of a blot of ink, that has run a little.
    blot: {
      on: "page",
      glass: [
        {
          points: [
            -5, -33, 0, -45, 12, -49, 24, -45, 37, -49, 49, -44, 53, -32, 48,
            -21, 46, -11, 42, -10, 41, -20, 32, -18, 23, -23, 13, -17, 1, -21,
          ],
          colors: [NIGHT],
          light: 0.6,
          outer: NO_LEAD,
          painted: { high: "#5a3ab8" },
        },
      ],
    },
    eyes: {
      on: "blot",
      blinks: true,
      looks: {
        idle: eyesIn("calm"),
        windup: eyesIn("angry", "#e81c10"),
        strike: eyesIn("wide", "#e81c10"),
        rest: eyesIn("tired"),
      },
    },
    mouth: {
      on: "page",
      at: [22, -8],
      looks: {
        idle: [
          {
            points: [-9, -3, 0, 1, 9, -4, 9, 0, 0, 5, -9, 1],
            colors: [NIGHT],
            light: 0.5,
            outer: 0,
            painted: {},
          },
        ],
        windup: [
          {
            points: [-14, 5, -9, -6, 9, -7, 15, 4, 8, 8, -7, 9],
            colors: ["#fff0c8"],
            light: 1.1,
            outer: 3.4,
            painted: {
              deep: "#b07a8a",
              high: "#fffdf0",
              strokes: [-7, 0, 7].map((x) =>
                line([x, -8, x + 0.5, 9], 2, { width: [2] }),
              ),
            },
          },
        ],
        rest: [
          {
            points: [-8, 3, 0, -2, 8, 3, 7, 6, 0, 2, -7, 6],
            colors: [NIGHT],
            light: 0.5,
            outer: 0,
            painted: {},
          },
        ],
        strike: [
          disc(0, 3, 11, 10, NIGHT, {
            light: 0.5,
            outer: NO_LEAD,
            painted: {},
          }),
          disc(0, 8, 7, 4, "#c84a8a", { outer: NO_LEAD, painted: {} }),
        ],
      },
    },
    nearArm: { on: "page", at: [-9, -16], late: 0.5, points: 1.6, glass: arm },
    // Its edges go first, once it burns.
    leftChar: {
      on: "left",
      at: [-28, -48],
      glass: charred([
        -26, -5, 28, -3, 22, 7, 12, 4, 4, 14, -6, 6, -14, 17, -27, 13,
      ]),
    },
    rightChar: {
      on: "right",
      at: [28, -48],
      glass: charred([
        -28, -4, 29, -6, 28, 12, 20, 6, 13, 9, 2, 3, -10, 8, -20, 3,
      ]),
    },
    leftFlame: {
      on: "left",
      at: [-32, -44],
      late: 0.4,
      light: "#ff9a2e",
      glass: flame(44, 13),
    },
    middleFlame: {
      on: "page",
      at: [0, -42],
      late: 0.4,
      light: "#ff9a2e",
      glass: flame(58, 16),
    },
    rightFlame: {
      on: "right",
      at: [36, -46],
      late: 0.4,
      light: "#ff9a2e",
      glass: flame(38, 12),
    },
  },
  poses: {
    idle: {
      pose: {
        ...UNBURNT,
        page: { x: -6 },
        left: { turn: 0.42, wide: -0.1 },
        nearArm: { turn: 0.35 },
        farArm: { turn: -0.35 },
      },
    },
    // It folds itself up as tight as it can.
    windup: {
      pose: {
        ...UNBURNT,
        nearArm: { turn: 0.9 },
        farArm: { turn: -0.9 },
        page: { x: -4, y: 9, tall: -0.12, wide: 0.1, turn: -0.08 },
        left: { turn: 1.05, wide: 0.1 },
        farLeg: { x: -4, tall: -0.3, y: 6 },
        nearLeg: { x: 4, tall: -0.3, y: 6 },
      },
      steps: 26,
      ease: creep,
    },
    // And flies as flat as a kite.
    strike: {
      pose: {
        ...UNBURNT,
        nearArm: { turn: 1.3 },
        farArm: { turn: -1.5, x: -11 },
        flap: { turn: -0.7 },
        page: { turn: 0.1, y: -4, x: -1, tall: -0.12 },
        left: { turn: 0.16, wide: -0.03 },
        farLeg: { turn: 0.9, y: -4 },
        nearLeg: { turn: 0.6, y: -4 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        ...UNBURNT,
        nearArm: { turn: 1.1 },
        farArm: { turn: -1.1 },
        flap: { turn: 0.9 },
        page: { x: -4, y: 13, tall: -0.1, turn: 0.07 },
        left: { turn: -0.22, wide: -0.06 },
        farLeg: { turn: 1.1, x: -8, y: 12 },
        nearLeg: { turn: -1.1, x: 8, y: 12 },
      },
      steps: 9,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, isGrounded, alight }, time, down }) {
    const flutter = Math.sin(time * (isGrounded ? 0.12 : 0.9))
    const much = mood === "windup" ? 0.02 : isGrounded ? 0.07 : 0.16
    const isBurning = alight > 0
    /** Less and less is left of it. */
    const burnt = isBurning ? 1.25 - alight / 400 : 0
    const lick = (from: number) =>
      isBurning ? 1 + Math.sin(time * 0.5 + from) * 0.22 : 0
    const dance = isBurning && mood === "idle" ? Math.sin(time * 0.6) : 0
    const flail = mood === "strike" ? Math.sin(moodSteps * 0.8) * 0.4 : 0
    return {
      all: { x: dance * 3 },
      leftChar: { tall: burnt, wide: isBurning ? 1 : 0 },
      rightChar: { tall: burnt, wide: isBurning ? 1 : 0 },
      leftFlame: { tall: lick(0), wide: isBurning ? 1 : 0 },
      middleFlame: { tall: lick(2), wide: isBurning ? 1 : 0 },
      rightFlame: { tall: lick(4), wide: isBurning ? 1 : 0 },
      farLeg: { turn: dance * 0.4 },
      nearLeg: { turn: -dance * 0.4 },
      nearArm: { turn: Math.sin(time * 0.1) * 0.12 + dance * 0.8 + flail },
      farArm: { turn: -Math.sin(time * 0.1) * 0.12 - dance * 0.8 - flail },
      page: {
        y: mood === "idle" ? Math.abs(Math.sin(time * 0.12)) * -4 : 0,
        // It points where it flies.
        turn: mood === "strike" ? down * 0.022 : 0,
      },
      left: { turn: flutter * much },
      right: { turn: -flutter * much },
    }
  },
  glow: { color: "#b88a3a", floor: "#ffd070" },
  splinters: [CREAM, AMBER, CREAM_HIGH, INK],
}
