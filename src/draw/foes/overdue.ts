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
import { easeIn, easeOut, overshoot } from "../pose"
import type { Foe } from "@/src/sim/foes/foe"
import { isSpent, WINDUP } from "@/src/sim/foes/overdue"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { stirOverdue } from "./overdueStirs"
import { NO_LEAD } from "./pieces"
import { HURT, isReeling } from "./reeling"

const GOWN = "#4c2eae"
/** Further from her there is less and less of it. */
const GOWN_PALE = "#5f4cc8"
const GOWN_PALER = "#7a74de"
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

/** A mouth that opens as far as its pose says: wide open it has teeth and a tongue. */
const MAW: Glass = [
  {
    points: [-19, -3, -8, -9, 8, -9, 19, -4, 17, 10, 8, 22, -7, 22, -16, 11],
    colors: [NIGHT],
    light: 0.5,
    outer: 3,
    painted: {
      strokes: [spot([-11, 19, -6, 11, 1, 9, 9, 12, 11, 18, 2, 23], "#e0609a")],
    },
  },
  {
    points: [-15, -4, -7, -7, 7, -7, 15, -4, 13, 1, 6, 3, -6, 3, -13, 1],
    colors: ["#fff2d0"],
    light: 1.25,
    outer: 0,
    painted: { round: 3 },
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

const BROW: Glass = [
  {
    points: [-15, 1, -8, -6, 6, -7, 15, -1, 7, 1, -6, 2],
    colors: [HAIR],
    light: 1,
    outer: 3,
    painted: { ...hair, round: 4 },
  },
]

/** One of her long hands, with its wrist at 0, 0. */
const hand = (fingers: readonly (readonly number[])[]): Glass => [
  ...fingers.map((points) => ({
    points,
    colors: [FACE],
    light: 1.3,
    outer: 4,
    painted: { ...face, round: 5 },
  })),
  {
    points: [-6, -9, 8, -12, 21, -8, 23, 4, 14, 12, -5, 9],
    colors: [FACE],
    light: 1.25,
    outer: 4.2,
    painted: {
      ...face,
      round: 8,
      strokes: [line([12, -7, 19, -3, 17, 5], 2.4, { strength: 0.5 })],
    },
  },
]
const POINTS = hand([
  [14, 2, 24, 1, 27, 8, 20, 13, 11, 11],
  [12, -11, 30, -12, 49, -9, 52, -5, 48, -2, 28, -2, 12, -2],
  [-2, -8, 4, -19, 12, -20, 13, -13, 8, -5],
])
const GRABS = hand([
  [10, 6, 24, 11, 37, 21, 40, 17, 30, 3, 16, -2],
  [14, 1, 32, 3, 50, 9, 53, 4, 36, -5, 16, -6],
  [12, -8, 30, -11, 50, -8, 52, -13, 34, -20, 12, -14],
  [0, -7, 9, -22, 23, -31, 27, -26, 18, -15, 10, -4],
])
const HANGS = hand([
  [14, -8, 28, -6, 39, 3, 37, 8, 26, 4, 12, 1],
  [12, -2, 25, 3, 33, 14, 29, 18, 19, 11, 9, 6],
  [2, 2, 11, 9, 13, 20, 8, 21, 2, 12],
])

const sleeve = (color: string, light: number): Glass => [
  {
    points: [
      -13, -8, -2, -15, 16, -14, 40, -17, 55, -21, 52, -7, 57, 6, 50, 19, 34,
      15, 14, 13, -6, 11,
    ],
    colors: [color],
    light,
    outer: 5.2,
    painted: {
      ...gown,
      round: 13,
      strokes: [
        ...between([8, -9, 30, -10, 47, -14], [6, 7, 28, 9, 45, 12], 3, (all) =>
          line(all, 2.6, { paint: GOWN_DEEP, strength: 0.7 }),
        ),
        line([48, -18, 45, -6, 50, 7, 44, 16], 3.4, {
          width: [3.4],
          paint: GOLD,
          strength: 0.9,
        }),
      ],
    },
  },
]

/** The edge of a hem that is cut in waves, from its upper corner to its lower one. */
const scallops = (x: number, high: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => {
    const y = (part: number) => -high + (2 * high * part) / count
    // The middle of it billows out further than its corners do.
    const out = (at: number) => 9 * (1 - (at / high) ** 2)
    const lobe = y(i + 0.5)
    const end = i < count - 1 ? [x + 1 - out(y(i + 1)), y(i + 1)] : []
    return [x - 6 - out(lobe), lobe, ...end]
  }).flat()

/**
 * A flounce of its train, with its hem to the left. It begins narrow and round under the
 * one before, and falls out wide, as a skirt does: so the hems stick out at the back.
 */
const flounce = (
  color: string,
  long: number,
  high: number,
  light: number,
  trim: `#${string}` = GOWN_HIGH,
): Glass => [
  {
    points: [
      high * 0.42,
      -high * 0.66,
      high * 0.62,
      0,
      high * 0.42,
      high * 0.66,
      -long * 0.5,
      high * 0.84,
      -long - 3,
      high * 1.06,
      ...scallops(-long, high, 3)
        .reduce<number[][]>((all, _, i, from) => {
          if (i % 2 === 0) all.unshift([from[i], from[i + 1]])
          return all
        }, [])
        .flat(),
      -long - 3,
      -high * 1.06,
      -long * 0.5,
      -high * 0.84,
    ],
    colors: [color],
    light,
    outer: 3,
    painted: {
      ...gown,
      round: 18,
      hatch: 0.08,
      strokes: [
        // The one before it throws its shadow on it.
        wash([-2, -high, -7, 0, -2, high], 15, 0.7, GOWN_DEEP),
        // Folds run out to where the hem dips in.
        ...[-0.36, 0.36].map((at) =>
          line(
            [-long * 0.3, at * high * 0.6, -long + 2, at * high * 1.02],
            3.4,
            { paint: GOWN_DEEP, strength: 0.75 },
          ),
        ),
        line(
          [
            -long + 6,
            -high * 0.94,
            -long - 2,
            -high * 0.45,
            -long - 3,
            0,
            -long - 2,
            high * 0.45,
            -long + 6,
            high * 0.94,
          ],
          3.6,
          { width: [3.6], paint: trim, strength: 0.85 },
        ),
      ],
    },
  },
]
/** How long each flounce is, and where the next one begins under it. */
const LONG = 34
const NEXT = [-LONG + 6, 0] as const

/** Its own light, that it leaves behind where it shoots off: from up there, down and along. */
const streak = (y: number, high: number, long: number, rise: number) => ({
  points: [
    30,
    y - high,
    -long * 0.35,
    y - high - rise * 0.14,
    -long * 0.75,
    y - high * 0.6 - rise * 0.6,
    -long,
    y - rise,
    -long * 0.7,
    y + high * 0.3 - rise * 0.4,
    -long * 0.3,
    y + high * 0.9,
    30,
    y + high,
  ],
  colors: [GOWN],
  light: 1.2,
  outer: NO_LEAD,
  painted: { ...gown, round: 18 },
})

/** Gone, until a pose brings it. */
const GONE = { wide: -1, tall: -1 } as const
/** As long as there is nothing in it, there is no sack. */
const LAID_DOWN = { wide: -0.3, tall: -0.3 } as const
const SHUT = { tall: -0.78, wide: -0.35 } as const

/** Its train, with each flounce turned by so much against the one before. */
const train = (...turns: readonly [number, number, number, number]) => ({
  train1: { turn: turns[0] },
  train2: { turn: turns[1] },
  train3: { turn: turns[2] },
  train4: { turn: turns[3] },
})
/** Up is surprise, and turned inward is anger. */
const brows = (up: number, anger: number) => ({
  browNear: { y: -up, turn: anger },
  browFar: { y: -up, turn: -anger },
})

/** Its hands point, until they are claws. */
const handOf = (foe: Foe): string => {
  const { mood, moodSteps } = foe
  if (mood === "windup") return moodSteps < WINDUP.coils ? "idle" : "strike"
  if (foe.attack === HURT) return "strike"
  return isSpent(foe) ? "rest" : mood
}
/** First it is surprised, and then it isn't pleased. */
const eyesOf = (foe: Foe): string => {
  const { mood, moodSteps, purse, isAsleep, attack } = foe
  if (isAsleep) return "idle spent"
  if (attack === HURT) return "idle hurt"
  if (mood === "windup") return moodSteps < WINDUP.rears + 6 ? mood : "strike"
  if (mood !== "idle" || !purse) return mood
  return isSpent(foe) ? "idle spent" : "idle laden"
}

/**
 * The ghost of a librarian, as long as a corridor, with a bill for whoever kept a book.
 * It rolls its train up over its head like a wave, and then it breaks.
 */
export const overdue: FoeGlass = {
  scale: 0.9,
  gives: 0.6,
  tells: true,
  trick: ["bill"],
  acts: (foe) =>
    isReeling(foe) && foe.purse === 0
      ? HURT
      : isSpent(foe)
        ? "spent"
        : foe.attack,
  parts: {
    smear: {
      at: [-40, -44],
      light: GOWN_HIGH,
      shine: 0.35,
      glass: [streak(0, 26, 250, 70), streak(26, 8, 190, 20)],
    },
    // From its hips to its shoulders, and it lies in the air on that.
    gown: {
      at: [-20, -52],
      glass: [
        {
          points: [
            -22, -26, -6, -33, 26, -30, 58, -30, 84, -20, 90, -2, 82, 18, 58,
            29, 24, 31, -8, 33, -24, 24, -30, 0,
          ],
          colors: [GOWN],
          light: 1.24,
          outer: 6,
          inner: 3,
          cut: alongLines([26, -44, 20, 0, 26, 44]),
          painted: {
            ...gown,
            round: 26,
            hatch: 0.12,
            strokes: [
              wash([-16, 24, 30, 26, 74, 16], 17, 0.5),
              ...between(
                [34, -24, 54, -20, 78, -14],
                [34, 20, 54, 20, 78, 12],
                3,
                (all) => line(all, 2.6, { paint: GOWN_DEEP, strength: 0.6 }),
              ),
              line([21, -28, 15, 0, 21, 28], 4, {
                width: [4],
                paint: GOLD,
                strength: 0.9,
              }),
            ],
          },
        },
      ],
    },
    farArm: {
      on: "gown",
      at: [66, 6],
      isBehind: true,
      glass: sleeve("#3a2290", 1.1),
    },
    farHand: {
      on: "farArm",
      at: [52, -1],
      isBehind: true,
      wears: handOf,
      looks: { idle: POINTS, strike: GRABS, rest: HANGS },
    },
    bill: {
      on: "farHand",
      at: [22, 2],
      late: 0.35,
      isBehind: true,
      bends: [1.5, 1.62, 1.5, 1.66, 1.5],
      glass: [
        {
          points: [
            0, -17, 50, -18, 104, -17, 99, -8, 107, 0, 99, 8, 104, 17, 50, 18,
            0, 17,
          ],
          colors: [PAPER],
          isSharp: true,
          light: 1.45,
          outer: 4.6,
          painted: {
            ...paper,
            round: 7,
            strokes: [
              ...[12, 23, 34, 45, 56, 67].map((x, i) =>
                line([x, -11, x, 10 - (i % 3) * 5], 3.2, {
                  width: [3.2],
                  paint: "#5a2a90",
                }),
              ),
              // And its seal, so that nobody can say that it isn't real.
              spot(round(85, 3, 8), "#c0509a"),
            ],
          },
        },
      ],
    },
    train1: {
      on: "gown",
      at: [-20, 0],
      isBehind: true,
      late: 0.08,
      glass: flounce(GOWN, LONG, 31, 1.2),
    },
    train2: {
      on: "train1",
      at: NEXT,
      isBehind: true,
      late: 0.14,
      glass: flounce(GOWN, LONG, 34, 1.16, GOLD),
    },
    train3: {
      on: "train2",
      at: NEXT,
      isBehind: true,
      late: 0.2,
      glass: flounce(GOWN_PALE, LONG, 37, 1.18),
    },
    train4: {
      on: "train3",
      at: NEXT,
      isBehind: true,
      late: 0.28,
      glass: flounce(GOWN_PALER, LONG, 39, 1.22, GOLD),
    },
    // It ends in nothing, and one can see the night through it.
    wisp: {
      on: "train4",
      at: NEXT,
      isBehind: true,
      late: 0.4,
      points: Math.PI,
      light: "#a8d8ff",
      shine: 0.3,
      glass: [
        {
          points: [
            12, -16, 16, 0, 12, 16, -14, 24, -46, 33, -36, 20, -68, 15, -46, 5,
            -68, -3, -44, -9, -55, -18, -32, -20, -14, -25,
          ],
          colors: [GOWN_PALER],
          light: 1.35,
          outer: NO_LEAD,
          painted: {
            ...gown,
            high: "#d0f4ff",
            round: 9,
            strokes: [
              wash([-20, -14, -28, 0, -20, 14], 20, 0.8, "#a8ecff"),
              line([2, -5, -20, -5, -42, -8], 2.6, { paint: GOWN }),
              line([2, 5, -24, 5, -50, 3], 2.6, { paint: GOWN }),
            ],
          },
        },
      ],
    },
    sack: {
      on: "gown",
      at: [34, -20],
      late: 0.12,
      hangs: true,
      wears: ({ purse }) => (purse > 0 ? "idle laden" : "idle"),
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

    collar: {
      on: "gown",
      at: [74, 4],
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
    head: { on: "gown", at: [90, 2], late: 0.12 },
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
    browNear: {
      on: "head",
      at: [-4, -45],
      glass: BROW,
    },
    browFar: {
      on: "head",
      at: [29, -45],
      glass: BROW,
    },
    eyes: {
      on: "head",
      blinks: true,
      wears: eyesOf,
      looks: {
        idle: lamps(EYES, "sly"),
        windup: lamps(EYES, "wide"),
        strike: lamps(EYES, "angry"),
        rest: lamps(EYES, "dazed"),
        "idle laden": lamps(EYES, "calm"),
        "idle spent": lamps(EYES, "tired"),
        "idle hurt": lamps(EYES, "shut"),
      },
    },
    mouth: { on: "head", at: [16, -4], glass: MAW },
    glasses: {
      on: "head",
      at: [1, -24],
      hops: 0.3,
      late: 0.1,
      glass: glasses,
    },
    arm: { on: "gown", at: [62, 12], glass: sleeve(GOWN, 1.32) },
    hand: {
      on: "arm",
      at: [52, -1],
      isBehind: true,
      wears: handOf,
      looks: { idle: POINTS, strike: GRABS, rest: HANGS },
    },
  },
  poses: {
    idle: {
      pose: {
        all: { x: 2, y: 22 },
        gown: { turn: -0.07 },
        head: { turn: 0.1 },
        ...train(0.2, 0.08, -0.16, -0.2),
        train1: { turn: 0.2, wide: -0.04 },
        arm: { turn: 0.85, wide: -0.15 },
        hand: { turn: -0.5 },
        farArm: { turn: 0.16, y: -8, wide: -0.18 },
        farHand: { turn: -0.2 },
        bill: { wide: -0.72, tall: -0.3 },
        mouth: SHUT,
        smear: GONE,
        sack: LAID_DOWN,
      },
      steps: 18,
    },
    // How dare you! Its glasses fly up, its hands fly out, and its gown goes on without it.
    "idle hurt": {
      pose: {
        all: { x: -12, y: 12 },
        gown: { turn: -0.34, wide: -0.12, tall: 0.1, y: 8 },
        head: { turn: -0.34, x: -12, y: -2, tall: 0.05 },
        arm: { turn: 1.25, wide: -0.1 },
        hand: { turn: -0.5, wide: 0.2, tall: 0.2 },
        farArm: { turn: -0.75, x: -6, y: -12, wide: -0.05 },
        farHand: { turn: -0.5, wide: 0.15, tall: 0.15 },
        bill: { wide: -0.5, tall: -0.3, turn: -1.2 },
        glasses: { y: -34, x: 6, turn: -0.45 },
        bun: { turn: -0.5, y: -4 },
        ...brows(12, -0.45),
        mouth: { tall: 0.2, wide: -0.1, y: -2 },
        ...train(0.72, 0.5, 0.3, 0.2),
        smear: GONE,
        sack: LAID_DOWN,
      },
      steps: 4,
      ease: overshoot,
    },
    // It has caught you: its head goes up, and its glasses hop.
    windup: {
      pose: {
        all: { x: -6 },
        gown: { turn: -0.22 },
        head: { turn: -0.06, y: -6 },
        arm: { turn: 0.5, wide: -0.1 },
        farArm: { turn: -0.3 },
        bill: { wide: -0.5, tall: -0.2 },
        glasses: { y: -12, turn: -0.1 },
        ...brows(9, -0.2),
        mouth: { tall: -0.55, wide: -0.5 },
        ...train(-0.08, -0.06, -0.04, 0),
        smear: GONE,
        sack: LAID_DOWN,
      },
      steps: 5,
      next: [
        {
          // It rears up, and its train comes up behind it and over its head.
          after: WINDUP.rears,
          steps: 22,
          ease: easeOut,
          pose: {
            all: { x: 6 },
            gown: { turn: -0.95, y: 12 },
            head: { turn: 0.72, x: -4, y: -2 },
            arm: { turn: 0.5, wide: -0.1 },
            hand: { turn: -0.5 },
            farArm: { turn: 2.3, wide: -0.2 },
            bill: { wide: -0.7, tall: -0.3 },
            glasses: { y: 4 },
            ...brows(-3, 0.35),
            mouth: { tall: -0.75, wide: -0.1 },
            ...train(0.95, 0.42, 0.62, 0.8),
            train1: { turn: 0.95, wide: 0.54, tall: 0.24 },
            smear: GONE,
            sack: LAID_DOWN,
          },
        },
        {
          // A long finger says who is meant, and it holds its breath.
          after: WINDUP.points,
          steps: 8,
          ease: overshoot,
          pose: {
            all: { x: 2 },
            gown: { turn: -1.0, y: 12 },
            head: { turn: 0.82, y: -2 },
            arm: { turn: 0.88, wide: 0.2 },
            hand: { turn: 0.06, wide: 0.25, tall: 0.25 },
            farArm: { turn: 2.3, wide: -0.2 },
            bill: { wide: -0.7, tall: -0.3 },
            glasses: { y: 4 },
            ...brows(-5, 0.45),
            mouth: { tall: -0.7, wide: 0.1 },
            ...train(0.98, 0.44, 0.7, 0.86),
            train1: { turn: 0.98, wide: 0.6, tall: 0.28 },
            smear: GONE,
            sack: LAID_DOWN,
          },
        },
        {
          // The last sign: both hands are claws over its head, and its mouth is open.
          after: WINDUP.coils,
          steps: 6,
          ease: overshoot,
          pose: {
            all: { x: -14, tall: -0.04 },
            gown: { turn: -1.16, y: 12 },
            head: { turn: 0.92, x: -2, y: -4 },
            arm: { turn: 0.86, wide: 0.1 },
            hand: { turn: -0.45, wide: 0.35, tall: 0.35 },
            farArm: { turn: 0.12, wide: 0.2, y: -10 },
            farHand: { turn: 0.3, wide: 0.3, tall: 0.3 },
            bill: GONE,
            glasses: { y: -4 },
            ...brows(3, 0.55),
            mouth: { tall: 0.45, wide: 0.3, y: -4 },
            ...train(1.05, 0.5, 0.78, 0.92),
            train1: { turn: 1.05, wide: 0.66, tall: 0.32 },
            smear: GONE,
            sack: LAID_DOWN,
          },
        },
      ],
    },
    // And then it is one long line, with both hands in front.
    strike: {
      pose: {
        all: { x: -2, y: 18 },
        gown: { turn: 0.03, tall: -0.2 },
        train1: { wide: -0.05, tall: -0.12 },
        head: { turn: -0.05, x: -16, y: -2, tall: -0.1, wide: 0.06 },
        arm: { turn: 0.08, wide: -0.1, y: 8 },
        hand: { turn: -0.12, wide: 0.3, tall: 0.3 },
        farArm: { turn: -0.12, y: -6, wide: -0.14 },
        farHand: { turn: -0.1, wide: 0.3, tall: 0.3 },
        bill: GONE,
        glasses: { y: -3 },
        ...brows(-3, 0.45),
        mouth: { tall: 0.2, wide: 0.2, y: -3 },
        smear: {},
        sack: LAID_DOWN,
      },
      steps: 3,
      next: [
        {
          after: 5,
          steps: 9,
          ease: easeIn,
          pose: {
            all: { x: -2, y: 18, wide: -0.03 },
            gown: { turn: 0.03, tall: -0.14 },
            head: { turn: -0.05, x: -16, y: -2, tall: -0.1, wide: 0.06 },
            arm: { turn: 0.08, wide: -0.1, y: 8 },
            hand: { turn: -0.12, wide: 0.3, tall: 0.3 },
            farArm: { turn: -0.12, y: -6, wide: -0.14 },
            farHand: { turn: -0.1, wide: 0.3, tall: 0.3 },
            bill: GONE,
            glasses: { y: -3 },
            ...brows(-3, 0.45),
            mouth: { tall: 0.2, wide: 0.2, y: -3 },
            smear: { tall: -1, wide: -0.3 },
            sack: LAID_DOWN,
          },
        },
        {
          // It sees that it has missed, and brakes with both hands: all its hems open.
          after: 36,
          steps: 8,
          pose: {
            all: { x: -8, y: 18, wide: -0.06 },
            gown: { turn: -0.06, tall: -0.04, wide: -0.08 },
            train1: { turn: 0.05, wide: -0.14, tall: 0.1 },
            train2: { turn: 0.1, tall: 0.05 },
            head: { turn: -0.16, x: -18, y: 0 },
            arm: { turn: 0.02, wide: -0.14, y: 8 },
            hand: { turn: -0.6, wide: 0.3, tall: 0.3 },
            farArm: { turn: -0.16, y: -6, wide: -0.16 },
            farHand: { turn: -0.5, wide: 0.3, tall: 0.3 },
            bill: GONE,
            glasses: { y: -8, turn: -0.1 },
            ...brows(5, 0.1),
            mouth: { tall: -0.3, wide: -0.2 },
            smear: { tall: -1, wide: -0.3 },
            sack: LAID_DOWN,
          },
        },
      ],
    },
    // Its train catches up with it, and all of it folds.
    rest: {
      pose: {
        all: { x: 8, y: 8, tall: -0.06 },
        gown: { turn: 0.06, x: 8, y: 20 },
        head: { turn: 0.16, y: 12, x: -2 },
        arm: { turn: 0.1, wide: -0.1 },
        farArm: { turn: -0.1, wide: -0.1 },
        bill: { wide: -0.8, tall: -0.5 },
        glasses: { y: 6, turn: 0.1 },
        ...brows(6, -0.3),
        mouth: { tall: -0.4, wide: -0.2 },
        ...train(-0.25, -0.1, 0, 0.1),
        smear: GONE,
        sack: LAID_DOWN,
      },
      steps: 7,
      next: [
        {
          // Then it hangs over nothing, as over a clothesline.
          after: 9,
          steps: 16,
          ease: overshoot,
          pose: {
            all: { x: 4, y: 8, tall: -0.05 },
            gown: { turn: 0.4, x: 2, y: 8 },
            head: { turn: -0.02, x: -10, y: 2 },
            arm: { turn: 0.35, wide: -0.25 },
            hand: { turn: 0.2 },
            farArm: { turn: 0.5, y: -6, wide: -0.25 },
            farHand: { turn: 0.1 },
            bill: { wide: -0.8, tall: -0.5 },
            glasses: { y: 11, turn: 0.16 },
            ...brows(7, -0.4),
            mouth: { tall: -0.45, wide: -0.25 },
            ...train(-0.75, -0.42, -0.3, -0.2),
            smear: GONE,
            sack: LAID_DOWN,
          },
        },
      ],
    },
    // It has what it came for, and more.
    "idle laden": {
      pose: {
        all: { y: 12 },
        sack: { wide: -0.08, tall: -0.25 },
        gown: { y: 14, turn: -0.03 },
        head: { turn: -0.1 },
        arm: { turn: -2.75, wide: -0.35, y: -6 },
        hand: { turn: 0.3 },
        farArm: { turn: 0.6, wide: -0.3 },
        bill: GONE,
        mouth: { tall: -0.45, wide: 0.05 },
        ...brows(6, -0.1),
        smear: GONE,
      },
      steps: 10,
    },
    // But it isn't used to carrying.
    "idle spent": {
      pose: {
        sack: { wide: -0.08, tall: -0.25 },
        gown: { turn: 0.16, y: 14 },
        head: { turn: 0.05, y: 4, x: -6 },
        arm: { turn: 0.7, wide: -0.25 },
        farArm: { turn: 0.8, wide: -0.3 },
        bill: GONE,
        glasses: { y: 10, turn: 0.12 },
        ...brows(7, -0.4),
        mouth: { tall: -0.4, wide: -0.2 },
        ...train(-0.5, -0.3, -0.25, -0.2),
        smear: GONE,
      },
      steps: 18,
    },
  },
  stirs: stirOverdue,
  glow: { color: "#6a5ac8", floor: "#b8a0ff" },
  splinters: [GOWN, FACE, HAIR, PAPER, GOLD],
}
