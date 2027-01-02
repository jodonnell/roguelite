import { between, line, ring, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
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

/** A white glove that somebody once put on for a puppet play, and never took off. */
export const hushpuppet: FoeGlass = {
  scale: 0.6,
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
    palm: { on: "trim", at: [0, -4], nods: 0.15 },
    // The finger that has everything to say.
    finger: {
      on: "palm",
      at: [12, -64],
      glass: fingerPart(50, 14.5, {
        strokes: [
          line([-9, -20, 0, -17, 9, -20], 2.2, { strength: 0.6 }),
          line([-8, -26, 0, -24, 8, -26], 1.6, { strength: 0.4 }),
        ],
      }),
    },
    fingertip: {
      on: "finger",
      at: [0, -42],
      glass: [
        {
          points: limb([0, 8, 0, -14, 0, -32, 0, -43], [13.5, 13.5, 12.5, 7]),
          colors: [INKY, LINEN],
          light: 1.15,
          outer: 5,
          cut: (x, y) => (y + x * 0.2 < -17 ? 0 : 1),
          painted: {
            ...linen,
            round: 12,
            strokes: [
              // It has turned many a page that wasn't dry.
              wash([-8, -30, 0, -26, 8, -30], 14, 0.5, "#241a90"),
              line([5, -38, 7, -30, 6, -24], 2.6, {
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
        "rest nods": lamps(EYES, "shut"),
      },
    },
    mouth: {
      on: "hand",
      looks: {
        idle: mouth(7, 2.4),
        windup: mouth(9, 3),
        strike: mouth(4.5, 5.5),
        rest: mouth(8, 3),
        "rest nods": mouth(5, 6.5),
      },
    },
  },
  poses: {
    // Its finger is curled up, and waits for a reason.
    idle: {
      pose: {
        finger: { turn: 0.62, tall: -0.3 },
        fingertip: { turn: 1.75 },
        thumb: { turn: -0.75 },
      },
      steps: 14,
    },
    // It breathes in, leans back, and up it goes.
    windup: {
      pose: {
        cuff: { wide: 0.15, tall: -0.1 },
        hand: { turn: -0.34, tall: 0.07, x: 0, y: 3 },
        finger: { turn: -0.55, tall: 0.02, x: -12, y: 4 },
        fingertip: { turn: -0.35 },
        thumb: { turn: -1.35 },
      },
      steps: 46,
      ease: creep,
    },
    strike: {
      pose: {
        cuff: { tall: 0.05, wide: -0.06 },
        hand: { turn: 0.07 },
        finger: { turn: -0.05, tall: 0.06, x: 2, y: -2 },
        fingertip: { turn: 0 },
        thumb: { turn: -0.35 },
      },
      steps: 8,
      ease: overshoot,
    },
    rest: {
      pose: {
        hand: { turn: 0.12, tall: -0.05 },
        finger: { turn: 0.8, tall: -0.2 },
        fingertip: { turn: 1.1 },
        thumb: { turn: -0.9 },
      },
      steps: 14,
      ease: easeOut,
    },
    // So much peace: it hangs its head, and its finger with it.
    "rest nods": {
      pose: {
        cuff: { tall: -0.12, wide: 0.12 },
        hand: { turn: 0.42, tall: -0.06, x: 8, y: 6 },
        finger: { turn: 1.1, tall: -0.15 },
        fingertip: { turn: 0.9 },
        thumb: { turn: -2.1 },
      },
      steps: 18,
      ease: easeOut,
    },
  },
  stirs({
    foe: { mood, attack, moodSteps },
    time,
  }): ReturnType<NonNullable<FoeGlass["stirs"]>> {
    const sway = Math.sin(time * 0.06)
    const isCalm = mood === "idle"
    const isNodding = mood === "rest" && attack === "nods"
    if (isNodding) {
      const breath = Math.sin(time * 0.055)
      return { hand: { turn: breath * 0.07 }, cuff: { tall: breath * 0.03 } }
    }
    if (mood === "strike") {
      // Its finger trembles, as that is all it can do not to shout itself.
      const tremble = Math.sin(moodSteps * 1.3) * 0.025
      return { finger: { turn: tremble }, hand: { turn: sway * 0.02 } }
    }
    return {
      hand: {
        turn: sway * (isCalm ? 0.11 : 0.03),
        x: isCalm ? sway * 2 : 0,
        tall: isCalm ? Math.sin(time * 0.085) * 0.03 : 0,
      },
      cuff: { wide: Math.sin(time * 0.17) * 0.035, turn: -sway * 0.03 },
      thumb: { turn: isCalm ? Math.sin(time * 0.06 - 1) * 0.16 : 0 },
      // It drums on its own forehead.
      fingertip: { turn: Math.max(0, Math.sin(time * 0.21)) * 0.22 },
    }
  },
  glow: { color: "#5ab890", floor: "#c8ffd8" },
  splinters: [LINEN, LINEN_LIGHT, VELVET, INKY, BRASS],
}
