import {
  alongLines,
  between,
  line,
  ring,
  round,
  spot,
  wash,
} from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const GOWN = "#4c2eae"
const GOWN_DEEP = "#1c0f62"
const GOWN_HIGH = "#c09aff"
const HAIR = "#8c2c8c"
const HAIR_DEEP = "#3c1268"
const HAIR_HIGH = "#ff9ad0"
const FACE = "#c4b2f4"
const FACE_DEEP = "#5a3ab4"
const FACE_HIGH = "#fff4e8"
const GOLD = "#f4b83a"
const GOLD_DEEP = "#a0442c"
const GOLD_HIGH = "#fff4a8"
const PAPER = "#ffe6ac"
const PAPER_DEEP = "#b8706a"
const PAPER_HIGH = "#fffce0"
const NIGHT = "#180a3c"

const gown = { deep: GOWN_DEEP, high: GOWN_HIGH }
const hair = { deep: HAIR_DEEP, high: HAIR_HIGH }
const face = { deep: FACE_DEEP, high: FACE_HIGH }
const gold = { deep: GOLD_DEEP, high: GOLD_HIGH }
const paper = { deep: PAPER_DEEP, high: PAPER_HIGH }

const EYES = {
  at: [
    [-3, -30],
    [28, -30],
  ],
  size: 11,
  color: "#ffd04a",
  high: "#fffbd0",
  dark: NIGHT,
} as const

const mouth = (a: number, b: number): Glass => [
  {
    points: round(15, -3, a, b),
    colors: [NIGHT],
    light: 0.5,
    outer: 2.2,
    painted: { strokes: [wash([5, b * 0.6, 25, b * 0.6], a, 0.7, "#ff9a4a")] },
  },
]

/** Half-moon glasses, over which it looks. */
const glasses: Glass = [
  {
    points: [6, 2, 12, -1, 19, 2, 19, 6, 12, 3, 6, 6],
    colors: [GOLD],
    light: 1.3,
    outer: 2.4,
    painted: gold,
  },
  ...[-3, 28].map((x) => ({
    points: [x - 14, 1, x, 3, x + 14, 1, x + 11, 12, x, 17, x - 11, 12],
    colors: ["#8ae8f4"],
    light: 1.45,
    outer: 3.6,
    painted: {
      deep: "#4a7ad8",
      high: "#f4fff0",
      strokes: [line([x - 5, 13, x + 5, 4], 3, { paint: "light" })],
    },
  })),
]

/** As long as there is nothing in it, there is no sack. */
const LAID_DOWN = { wide: -0.3, tall: -0.3 } as const

/** The ghost of a librarian, as long as a corridor, with a bill for whoever kept a book. */
export const overdue: FoeGlass = {
  scale: 0.67,
  trick: ["bill"],
  parts: {
    sack: {
      at: [-30, -112],
      late: 0.45,
      hangs: true,
      looks: {
        "idle laden": [
          {
            points: [
              6, -10, -10, 8, -46, 26, -62, 62, -40, 92, 0, 92, 22, 60, 12, 20,
            ],
            colors: ["#b8683c"],
            light: 1.1,
            outer: 6,
            painted: {
              deep: "#4c1a50",
              high: "#ffc484",
              round: 26,
              strokes: between(
                [-4, 4, -40, 30, -52, 66],
                [4, 4, 8, 34, 10, 70],
                4,
                (points) => line(points, 3, { strength: 0.5 }),
              ),
            },
          },
          {
            points: round(-24, 56, 18),
            colors: [GOLD],
            light: 1.5,
            outer: 4.5,
            painted: {
              ...gold,
              strokes: [
                line(ring(-24, 56, 12, 12), 2.4, {
                  width: [2.4],
                  strength: 0.6,
                }),
              ],
            },
          },
        ],
      },
    },
    // It lies in the air, face down, as others lie in the bath.
    gown: {
      at: [34, -50],
      late: 0.08,
      glass: [
        {
          points: [
            -58, -24, -30, -33, 6, -36, 38, -28, 50, -4, 42, 20, 14, 31, -22,
            32, -58, 24, -66, 0,
          ],
          colors: [GOWN],
          light: 1.22,
          outer: 6,
          inner: 3,
          cut: alongLines([-20, -44, -12, 0, -24, 44]),
          painted: {
            ...gown,
            round: 28,
            hatch: 0.12,
            strokes: [
              wash([-50, 20, 0, 24, 36, 14], 18, 0.5),
              // A hem that somebody took great care over.
              line([-52, -22, -57, 0, -52, 22], 3.4, {
                width: [3.4],
                paint: GOLD,
                strength: 0.9,
              }),
            ],
          },
        },
      ],
    },
    // Its gown ends in nothing, and comes after it like a train along a corridor.
    tail: {
      on: "gown",
      at: [-44, 0],
      isBehind: true,
      late: 0.5,
      bends: [3.1, 3.3, 3.0, 3.25, 3.05],
      glass: [
        {
          points: [
            -12, -25, 16, -27, 40, -22, 62, -18, 84, -20, 74, -9, 90, -2, 72, 6,
            80, 16, 56, 14, 38, 22, 14, 26, -12, 24,
          ],
          colors: [GOWN],
          light: 1.08,
          outer: 6,
          painted: {
            ...gown,
            round: 20,
            strokes: [
              ...between(
                [0, -14, 40, -13, 84, -12],
                [0, 14, 40, 13, 84, 10],
                3,
                (points) => line(points, 3.2, { paint: GOWN_DEEP }),
              ),
              // Where it ends, one can see the night through it.
              wash([68, -16, 74, 0, 68, 14], 15, 0.6, "#a8ecff"),
            ],
          },
        },
      ],
    },
    head: { on: "gown", at: [42, 2], late: 0.2 },
    bun: {
      on: "head",
      at: [-27, -50],
      late: 0.35,
      hops: 0.3,
      glass: [
        {
          points: [-30, -26, -24, -32, 24, 4, 32, 14, 18, 10],
          colors: [GOLD],
          isSharp: true,
          light: 1.25,
          outer: 4.5,
          painted: gold,
        },
        {
          points: round(-4, -7, 21, 20),
          colors: [HAIR],
          light: 1.2,
          outer: 6,
          painted: {
            ...hair,
            strokes: [
              line([-18, -2, -10, -18, 4, -18, 10, -6, 2, 4, -6, -4], 3.4, {
                strength: 0.8,
                paint: HAIR_DEEP,
              }),
            ],
          },
        },
      ],
    },
    skull: {
      on: "head",
      glass: [
        {
          points: [
            8, -69, 30, -62, 45, -42, 46, -20, 34, 2, 14, 13, -8, 8, -26, -8,
            -31, -30, -24, -54, -8, -66,
          ],
          colors: [FACE],
          light: 1.24,
          outer: 6,
          painted: {
            ...face,
            round: 24,
            strokes: [
              // The hair throws its shadow on it, and it still blushes.
              wash([-28, -40, 8, -52, 42, -40], 14, 0.4),
              wash([-14, -4, -12, -4], 13, 0.35, "#f07ac0"),
              wash([36, -6, 38, -6], 11, 0.35, "#f07ac0"),
            ],
          },
        },
        {
          points: [
            -35, -26, -36, -46, -24, -66, 4, -77, 32, -69, 48, -44, 30, -54, 12,
            -59, -8, -52, -22, -38,
          ],
          colors: [HAIR],
          light: 1.2,
          outer: 5.5,
          painted: {
            ...hair,
            round: 14,
            strokes: between(
              [-34, -32, -22, -56, 6, -72],
              [-22, -38, -6, -54, 14, -60],
              3,
              (points) => line(points, 2.8, { paint: HAIR_DEEP }),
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
        rest: lamps(EYES, "tired"),
        "idle laden": lamps(EYES, "calm"),
      },
    },
    glasses: {
      on: "head",
      at: [1, -24],
      hops: 0.35,
      late: 0.1,
      glass: glasses,
    },
    mouth: {
      on: "head",
      looks: {
        idle: mouth(6, 2.6),
        windup: mouth(8, 5),
        strike: mouth(12, 9),
        rest: mouth(5, 4),
        "idle laden": [
          {
            points: [1, -8, 15, -3, 30, -9, 26, 3, 14, 8, 4, 2],
            colors: [PAPER_HIGH],
            light: 1.3,
            outer: 3,
          },
        ],
      },
    },
    collar: {
      on: "gown",
      at: [34, 4],
      glass: [
        {
          points: [
            -30, -8, 4, 4, 36, -8, 34, 10, 20, 18, 4, 11, -10, 19, -28, 11,
          ],
          colors: [PAPER],
          light: 1.25,
          outer: 5,
          painted: { ...paper, round: 8 },
        },
        {
          points: round(4, 10, 7),
          colors: [GOLD],
          light: 1.4,
          outer: 3.4,
          painted: gold,
        },
      ],
    },
    arm: {
      on: "gown",
      at: [14, 14],
      glass: [
        {
          points: round(52, -2, 12, 11),
          colors: [FACE],
          light: 1.2,
          outer: 5,
          painted: face,
        },
        {
          points: [-10, -9, 16, -12, 42, -18, 48, -3, 45, 14, 18, 10, -9, 9],
          colors: [GOWN],
          light: 1.3,
          outer: 5.5,
          painted: {
            ...gown,
            round: 12,
            strokes: [
              line([39, -17, 43, -2, 40, 13], 3, {
                width: [3],
                paint: GOLD,
                strength: 0.9,
              }),
            ],
          },
        },
      ],
    },
    bill: {
      on: "arm",
      at: [54, -2],
      late: 0.12,
      isBehind: true,
      bends: [0.5, 0.7, 0.9, 0.7, 0.5],
      glass: [
        {
          points: [
            0, -18, 30, -18, 58, -18, 53, -9, 61, 0, 53, 9, 58, 18, 30, 18, 0,
            18,
          ],
          colors: [PAPER],
          isSharp: true,
          light: 1.4,
          outer: 5,
          painted: {
            ...paper,
            round: 8,
            strokes: [
              ...[12, 21, 30].map((x, i) =>
                line([x, -11, x, 9 - i * 4], 3.2, {
                  width: [3.2],
                  paint: "#5a2a90",
                }),
              ),
              // And its seal, so that nobody can say that it isn't real.
              spot(round(44, 5, 6), "#c0509a"),
            ],
          },
        },
      ],
    },
  },
  poses: {
    idle: {
      pose: {
        arm: { turn: -0.35, wide: -0.33 },
        bill: { wide: -0.4, tall: -0.1 },
        sack: LAID_DOWN,
      },
    },
    // It draws back like a bow, with the bill high over its head.
    windup: {
      pose: {
        all: { x: -12 },
        gown: { turn: -0.2, wide: -0.1, tall: 0.1, x: 16 },
        head: { turn: 0.1, x: -6, y: -2 },
        arm: { turn: -0.9, wide: -0.2 },
        bill: { wide: -0.2, tall: 0.1 },
        tail: { turn: 0.5, wide: -0.25, tall: 0.15 },
        glasses: { y: 4 },
        sack: LAID_DOWN,
      },
      steps: 32,
      ease: creep,
    },
    // And then it is one long line, with the bill in front.
    strike: {
      pose: {
        gown: { turn: 0.05, wide: 0.1, tall: -0.1 },
        head: { turn: -0.1, x: 4, y: 2 },
        arm: { turn: -0.25, wide: -0.18 },
        bill: { wide: -0.3, tall: 0.1 },
        tail: { wide: 0.02, tall: -0.16 },
        sack: LAID_DOWN,
      },
      steps: 6,
    },
    // Out of breath, it hangs over nothing, as over a clothesline.
    rest: {
      pose: {
        gown: { turn: 0.06, y: -4, x: 12 },
        head: { turn: 0.2, y: 8 },
        arm: { turn: 0.3, wide: -0.45 },
        bill: { wide: -0.75, tall: -0.3 },
        tail: { turn: -0.15, y: -4, wide: -0.15 },
        glasses: { y: 9, turn: 0.12 },
        sack: LAID_DOWN,
      },
      steps: 16,
      ease: easeOut,
    },
    // It has what it came for, and more.
    "idle laden": {
      pose: {
        sack: { wide: -0.3, tall: -0.3 },
        gown: { y: 6 },
        head: { turn: -0.12 },
        arm: { wide: -1, tall: -1 },
      },
      steps: 8,
    },
  },
  stirs({ foe: { mood, moodSteps }, time }) {
    const float = Math.sin(time * 0.05)
    const isAngry = mood === "windup" || mood === "strike"
    /** It shakes with anger before it goes. */
    const shakes =
      mood === "windup" ? Math.sin(time * 1.2) * Math.min(1, moodSteps / 30) : 0
    return {
      all: { y: isAngry ? 0 : float * 6 },
      gown: {
        turn: isAngry ? shakes * 0.012 : Math.sin(time * 0.05 + 1) * 0.05,
      },
      // A long slow wave goes through all of it.
      tail: {
        turn: Math.sin(time * 0.05 - 1.2) * (isAngry ? 0.06 : 0.16),
        wide: Math.sin(time * 0.08) * 0.05,
      },
      arm: { turn: isAngry ? shakes * 0.06 : float * 0.14 },
      head: { turn: Math.sin(time * 0.05) * 0.05 },
    }
  },
  glow: { color: "#6a5ac8", floor: "#b8a0ff" },
  splinters: [GOWN, FACE, HAIR, PAPER, GOLD],
}
