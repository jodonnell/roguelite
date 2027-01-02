import { between, line, ring, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeIn, easeOut, overshoot } from "../pose"
import { PICKED_UP } from "@/src/sim/foes/hushpuppet"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { mouthAt } from "./pieces"

const LINEN = "#f6e4c4"
const LINEN_LIGHT = "#fffbe6"
const LINEN_DEEP = "#74489e"
const VELVET = "#0c6a50"
const VELVET_LIGHT = "#8cf0a0"
const VELVET_DEEP = "#0c1c58"
const INKY = "#2f6ae0"
const BRASS = "#f0b440"

const linen = { deep: LINEN_DEEP, high: LINEN_LIGHT }
const velvet = { deep: VELVET_DEEP, high: VELVET_LIGHT }

/** One finger that points up from its 0, 0. */
const fingerPart = (long: number, wide: number, more = {}): Glass => [
  {
    points: limb(
      [0, 8, 0, -long * 0.35, 0, -long * 0.75, 0, -long],
      [wide, wide * 0.94, wide * 0.92, wide * 0.55],
    ),
    colors: [LINEN],
    light: 1.12,
    outer: 5,
    painted: { ...linen, round: 12, hatch: 0.08, ...more },
  },
]

const EYES = {
  at: [
    [-3, -34],
    [24, -34],
  ],
  size: 10.5,
  color: "#ffc23a",
  high: "#fff8c0",
} as const

const mouth = mouthAt(12, -10, 2.4)

/** All of it on the floor, as long as it is. */
const FLAT = {
  cuff: { wide: 0.2, tall: -0.45 },
  palm: { turn: 1.25, x: 2, y: 8 },
  hand: { tall: -0.06 },
  finger: { turn: 0.5, x: 4, tall: -0.22 },
  fingertip: { turn: -0.06, tall: -0.1 },
  thumb: { turn: -1.5 },
} as const

/** A white glove as large as a door, from the play of a giant, that was never taken off. */
export const hushpuppet: FoeGlass = {
  scale: 1.12,
  parts: {
    // It glides on its own cuff.
    cuff: {
      at: [0, 0],
      glass: [
        {
          points: [
            -30, -74, -36, -40, -54, -4, -40, 2, -26, -4, -12, 3, 3, -4, 17, 3,
            31, -4, 44, 2, 55, -5, 38, -40, 32, -74,
          ],
          colors: [VELVET],
          light: 1.1,
          painted: {
            ...velvet,
            round: 24,
            hatch: 0.12,
            strokes: [
              ...between(
                [-22, -68, -28, -36, -40, -6],
                [24, -68, 28, -36, 42, -6],
                5,
                (points) => line(points, 3.2, { strength: 0.6 }),
              ),
              wash([-30, -62, 0, -56, 30, -62], 15, 0.6),
              // Two rows of braid: it has always been in good houses.
              ...[-15, -23].map((y) =>
                line([-50, y, -24, y + 4, 0, y + 6, 24, y + 4, 50, y], 3, {
                  width: [3],
                  paint: BRASS,
                  strength: 0.95,
                }),
              ),
            ],
          },
        },
      ],
    },
    trim: {
      on: "cuff",
      at: [0, -66],
      hops: 0.15,
      glass: [
        {
          points: [
            -38, -9, 0, -13, 38, -9, 42, 5, 24, 10, 0, 7, -24, 10, -42, 5,
          ],
          colors: [LINEN],
          light: 1.1,
          outer: 4,
          painted: {
            ...linen,
            strokes: [
              line([-36, -1, 0, -4, 36, -1], 2.2, { strength: 0.6 }),
              wash([-34, 7, 0, 4, 34, 7], 7, 0.4),
            ],
          },
        },
      ],
    },
    button: {
      on: "cuff",
      at: [30, -34],
      glass: [
        {
          points: round(0, 0, 9, 9),
          colors: [BRASS],
          light: 1.35,
          outer: 3.6,
          painted: {
            high: "#fff6b8",
            deep: "#8a3c30",
            round: 5,
            strokes: [spot(ring(0, 0, 2.4), "ink")],
          },
        },
      ],
    },
    palm: { on: "trim", at: [0, -4], nods: 0.06 },
    // The finger that has everything to say.
    finger: {
      on: "palm",
      at: [12, -64],
      glass: fingerPart(84, 20, {
        strokes: [
          line([-13, -40, 0, -36, 13, -40], 2.6, { strength: 0.6 }),
          line([-12, -48, 0, -45, 12, -48], 2, { strength: 0.4 }),
        ],
      }),
    },
    fingertip: {
      on: "finger",
      at: [0, -76],
      glass: [
        {
          points: limb([0, 10, 0, -26, 0, -62, 0, -80], [19, 19, 18, 10]),
          colors: [INKY, LINEN],
          light: 1.15,
          outer: 5,
          cut: (x, y) => (y + x * 0.2 < -38 ? 0 : 1),
          painted: {
            ...linen,
            round: 12,
            strokes: [
              // It has turned many a page that wasn't dry.
              wash([-11, -56, 0, -50, 11, -56], 20, 0.5, "#241a90"),
              line([7, -70, 10, -58, 9, -46], 3.4, {
                paint: "#d8ecff",
                strength: 0.8,
              }),
            ],
          },
        },
      ],
    },
    hand: {
      on: "palm",
      glass: [
        {
          points: [
            -28, 6, -40, -26, -38, -58, -22, -72, 6, -76, 34, -68, 44, -44, 40,
            -14, 28, 6,
          ],
          colors: [LINEN],
          light: 1.12,
          painted: {
            ...linen,
            round: 26,
            hatch: 0.1,
            strokes: [
              // Three seams on the back of the hand, as good gloves have.
              ...[-28, -20, -12].map((x) =>
                line([x, -62, x - 2, -52, x - 1, -43], 2.4, { strength: 0.55 }),
              ),
              wash([-28, 0, 0, 4, 28, 0], 12, 0.45),
              wash([-34, -50, -34, -24, -26, -4], 14, 0.4),
            ],
          },
        },
      ],
    },
    // The other three are folded over its forehead, like a fringe.
    knuckles: {
      on: "hand",
      at: [0, -66],
      hops: 0.2,
      glass: [-25, -4].map((x, i) => ({
        points: [
          x - 12,
          4,
          x - 13,
          -12,
          x,
          -21 - i * 2,
          x + 12,
          -12,
          x + 12,
          6,
          x,
          13,
        ],
        colors: [LINEN],
        light: 1.14,
        outer: 4.6,
        painted: {
          ...linen,
          round: 10,
          strokes: [line([x - 6, -7, x, -10, x + 6, -7], 2, { strength: 0.5 })],
        },
      })),
    },
    thumb: {
      on: "hand",
      at: [-32, -18],
      isBehind: true,
      glass: fingerPart(42, 13),
    },
    eyes: {
      on: "hand",
      blinks: true,
      looks: {
        idle: lamps(EYES, "sly"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "wide", true),
        rest: lamps(EYES, "tired"),
      },
    },
    mouth: {
      on: "hand",
      looks: {
        idle: mouth(7, 2.4),
        windup: mouth(9, 3),
        strike: mouth(4.5, 5.5),
        rest: mouth(8, 3),
      },
    },
  },
  poses: {
    // Its finger is hooked over its forehead, and waits for a reason.
    idle: {
      pose: {
        finger: { turn: 1.0, tall: -0.46 },
        fingertip: { turn: 2.05, tall: -0.25 },
        thumb: { turn: -0.75 },
      },
      steps: 18,
    },
    // Up it goes, as high as it gets, and all of it leans back.
    windup: {
      pose: {
        cuff: { wide: 0.07, tall: -0.05 },
        palm: { turn: -0.12 },
        finger: { turn: 0, tall: -0.18, x: -6 },
        fingertip: { turn: 0.06 },
        thumb: { turn: -1.1 },
      },
      steps: 26,
      ease: overshoot,
    },
    // And comes down like a tree, with the whole hand after it.
    strike: { pose: FLAT, steps: 6, ease: easeIn },
    rest: { pose: FLAT, steps: 1 },
    "rest up": {
      pose: {
        palm: { turn: 0.16 },
        finger: { turn: 1.05, tall: -0.42 },
        fingertip: { turn: 1.9, tall: -0.25 },
        thumb: { turn: -0.9 },
      },
      steps: 15,
      ease: easeOut,
    },
  },
  acts: ({ mood, moodSteps, attack }) =>
    mood === "rest" && moodSteps > PICKED_UP ? "up" : attack,
  stirs({
    foe: { mood, moodSteps },
    time,
    ahead,
  }): ReturnType<NonNullable<FoeGlass["stirs"]>> {
    const sway = Math.sin(time * 0.04)
    if (mood === "windup") {
      // So much weight up there trembles more and more.
      const strain = Math.min(1, moodSteps / 60) * 0.03
      return { palm: { turn: Math.sin(moodSteps * 1.1) * strain } }
    }
    if (mood === "strike" || (mood === "rest" && moodSteps <= PICKED_UP)) {
      // It bounces once, and then it lies there and breathes.
      const jolt = mood === "strike" ? Math.max(0, 1 - moodSteps / 18) : 0
      const breath = Math.sin(moodSteps * 0.11)
      return {
        finger: { turn: jolt * Math.sin(moodSteps * 0.9) * 0.05 },
        cuff: { wide: jolt * 0.1 + breath * 0.02, tall: breath * 0.03 },
      }
    }
    // It drags itself along on its cuff: first the hem, and then the rest.
    const drags = ahead > 0.1 ? Math.sin(time * 0.1) : 0
    return {
      palm: { turn: sway * 0.04 + drags * 0.05 },
      cuff: { wide: drags * 0.07, tall: -drags * 0.04 },
      // It drums on its own forehead.
      fingertip: { turn: Math.max(0, Math.sin(time * 0.16)) * 0.2 },
    }
  },
  glow: { color: "#5ab890", floor: "#c8ffd8" },
  splinters: [LINEN, LINEN_LIGHT, VELVET, INKY, BRASS],
}
