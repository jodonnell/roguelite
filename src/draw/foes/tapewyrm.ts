import { inchOf, LONGEST, tapeOf } from "@/src/sim/foes/tapewyrm"
import { along, line, round, spot, type Stroke, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const SCALE = 0.9
const JADE = "#128a62"
const JADE_LIGHT = "#b4f878"
const JADE_DEEP = "#0c2c68"
const TAPE = "#f6cc4a"
const TAPE_DEEP = "#a85a3a"
const TAPE_LIGHT = "#fffbc8"
const BRASS = "#eaa632"
const BRASS_DEEP = "#7a3440"
const NIGHT = "#150a2c"

/** Its tape comes out in pieces of this length, in pixels of the room. */
export const PIECE = 60
export const PIECES = Math.ceil(LONGEST / PIECE)
/** Its mouth, from the middle of its feet. */
export const MOUTH = [0, -40] as const

const mark = (x: number, tall: number): Stroke =>
  line([x, -14, x, -14 + tall], 4.6, { width: [4.6], strength: 0.95 })

const long = PIECE / SCALE
/** Marked like a tape, but for the numbers, on which nobody agrees. */
export const piece: Glass = [
  {
    points: [-2, -15, long + 2, -15, long + 2, 15, -2, 15],
    colors: [TAPE],
    isSharp: true,
    light: 1.4,
    outer: 4,
    painted: {
      deep: TAPE_DEEP,
      high: TAPE_LIGHT,
      round: 7,
      relief: 0.5,
      grain: 0,
      strokes: [
        mark(long * 0.25, 10),
        mark(long * 0.5, 17),
        mark(long * 0.75, 10),
        mark(long * 0.98, 25),
      ],
    },
  },
]

const tape = Object.fromEntries(
  Array.from({ length: PIECES }, (_, i) => [
    `tape${i}`,
    {
      at: [MOUTH[0] + i * long, MOUTH[1]] as const,
      glass: piece,
      isLost: true,
    },
  ]),
)

const EYES = {
  at: [
    [1, -15],
    [28, -14],
  ],
  size: [11.5, 11],
  color: "#ffc42e",
  high: "#fffac0",
  dark: NIGHT,
} as const

const jade = { deep: JADE_DEEP, high: JADE_LIGHT }
const brass = { deep: BRASS_DEEP, high: "#fff2a4" }

const foot: Glass = [-9, 9].map((x) => ({
  points: [x - 9, -16, x + 7, -16, x + 13, -3, x + 12, 1, x - 10, 1],
  colors: [JADE],
  light: 1.2,
  outer: 5,
  painted: { ...jade, round: 7 },
}))

/** Its body is its own tape, in so many rolls one behind the other. */
const ROLLS = 5
const ROLL = { wide: 25, tall: 29 }
const MIDDLE = -31
const placeOfRoll = (i: number) => (i - (ROLLS - 1) / 2) * 37 - 22

const roll: Glass = [
  {
    points: ellipse(0, 0, ROLL.wide, ROLL.tall, 20),
    colors: [TAPE],
    light: 1.25,
    outer: 6,
    painted: {
      deep: TAPE_DEEP,
      high: TAPE_LIGHT,
      round: 20,
      // It is marked along its back.
      strokes: [
        line([-12, -27, -11, -13], 5, { width: [5], strength: 0.9 }),
        line([2, -30, 2, -8], 5, { width: [5], strength: 0.9 }),
        line([15, -27, 14, -13], 5, { width: [5], strength: 0.9 }),
        wash([-16, 18, 0, 24, 16, 18], 9, 0.4, TAPE_DEEP),
      ],
    },
  },
]

const rolls = Object.fromEntries(
  Array.from({ length: ROLLS }, (_, i) => [
    `roll${i}`,
    { on: "body", at: [placeOfRoll(i), 0] as const, glass: roll },
  ]),
)

/** An inchworm: it draws up its back, and stretches again. From 0, flat, to 1. */
const humped = (high: number, drawn: number) =>
  Object.fromEntries(
    Array.from({ length: ROLLS }, (_, i) => {
      const up = Math.sin((Math.PI * i) / (ROLLS - 1))
      return [`roll${i}`, { x: -placeOfRoll(i) * drawn, y: -up * high }]
    }),
  )

const pin = (x: number, y: number, way: number): Shape[] => {
  const [a, b] = [Math.cos(way), Math.sin(way)]
  return [
    {
      points: limb([x, y, x + a * 20, y + b * 20], [2.6, 2.2]),
      colors: ["#cfd6ee"],
      light: 1.2,
      outer: 2.6,
      painted: {},
    },
    {
      points: round(x + a * 23, y + b * 23, 6.4),
      colors: [BRASS],
      light: 1.35,
      outer: 3.4,
      painted: { ...brass, round: 6 },
    },
  ]
}

/** A tailor's tape that has read about dragons, and walks as an inchworm does. */
export const tapewyrm: FoeGlass = {
  scale: SCALE,
  // All of its tape would be squashed with it.
  gives: 0,
  parts: {
    ...tape,
    body: { at: [0, MIDDLE] },
    tail: {
      on: "body",
      at: [-110, 8],
      late: 0.5,
      points: Math.PI,
      isBehind: true,
      glass: [
        {
          points: limb([12, 0, -8, 4, -18, -8, -14, -24], [12, 11, 9, 5]),
          colors: [JADE],
          light: 1.2,
          outer: 5,
          painted: { ...jade, round: 8 },
        },
      ],
    },
    lowerFoot: { on: "body", at: [placeOfRoll(0), -MIDDLE], glass: foot },
    upperFoot: {
      on: "body",
      at: [placeOfRoll(ROLLS - 1), -MIDDLE],
      glass: foot,
    },
    pins: {
      on: "body",
      at: [placeOfRoll(2), -12],
      late: 0.15,
      glass: [...pin(-10, 0, -1.9), ...pin(2, -4, -1.5), ...pin(13, 0, -1.1)],
    },
    ...rolls,
    head: { on: "body", at: [70, -12], late: 0.08, nods: 0.2 },
    jaw: {
      on: "head",
      at: [2, 10],
      glass: [
        {
          points: [-12, -4, 42, -2, 46, 8, 28, 21, -4, 19],
          colors: [JADE],
          light: 1,
          outer: 5.5,
          painted: { ...jade, round: 11 },
        },
      ],
    },
    skull: {
      on: "head",
      glass: [
        {
          points: [
            -24, -28, -6, -38, 20, -38, 42, -26, 54, -8, 51, 5, 2, 9, -22, 5,
          ],
          colors: [JADE],
          light: 1.1,
          outer: 5.5,
          painted: {
            ...jade,
            round: 17,
            strokes: [
              spot(round(43, -9, 2.4), "ink"),
              line([4, 4, 24, 3, 44, 0], 2.4, { strength: 0.5 }),
              ...along([-14, -8, -12, -20, -6, -28], 3, (x, y) =>
                line([x - 3, y - 3, x + 2, y, x - 3, y + 4], 2.2, {
                  strength: 0.6,
                }),
              ),
            ],
          },
        },
      ],
    },
    face: {
      on: "head",
      blinks: true,
      looks: {
        idle: lamps(EYES, "calm"),
        windup: lamps(EYES, "angry", true),
        "windup reel": lamps(EYES, "wide", true),
        strike: lamps(EYES, "angry", true),
        rest: lamps(EYES, "tired"),
        "rest snapped": lamps(EYES, "dazed"),
      },
    },
    // A thimble, worn as a crown.
    thimble: {
      on: "head",
      at: [2, -27],
      late: 0.12,
      hops: 0.15,
      glass: [
        {
          points: [-16, 2, -12, -20, -5, -26, 7, -26, 13, -20, 17, 2],
          colors: [BRASS],
          light: 1.3,
          outer: 5,
          painted: {
            ...brass,
            round: 11,
            strokes: [
              line([-16, -3, 0, -1, 16, -3], 2.4, { width: [2.4] }),
              ...[-8, -15, -21].flatMap((y, row) =>
                [-8, -1, 6].map((x) =>
                  spot(round(x + (row % 2) * 3.5, y, 1.6), "ink", {
                    strength: 0.75,
                  }),
                ),
              ),
            ],
          },
        },
      ],
    },
    // What is left of a tape that has snapped.
    rag: {
      on: "head",
      at: [44, 10],
      late: 0.5,
      hangs: true,
      isLost: true,
      glass: [
        {
          points: [-9, -2, 9, -2, 10, 26, 3, 20, -2, 30, -9, 22],
          colors: [TAPE],
          isSharp: true,
          light: 1.35,
          outer: 4.4,
          painted: {
            deep: TAPE_DEEP,
            high: TAPE_LIGHT,
            round: 6,
            strokes: [
              line([-9, 6, 0, 6], 2.4, { width: [2.4] }),
              line([-9, 14, 5, 14], 2.4, { width: [2.4] }),
            ],
          },
        },
      ],
    },
  },
  poses: {
    idle: { pose: { rag: { wide: -1, tall: -1 } } },
    // It draws up its back, takes a deep breath, and aims along its nose.
    windup: {
      pose: {
        rag: { wide: -1, tall: -1 },
        ...humped(16, 0.2),
        pins: { y: -16 },
        lowerFoot: { x: 18 },
        tail: { x: 20 },
        head: { x: -12, y: 2 },
        jaw: { turn: 0.32, y: 5 },
        thimble: { turn: -0.2 },
      },
      steps: 36,
      ease: creep,
    },
    // And all of it goes out through its mouth.
    strike: {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { x: 4, tall: -0.06 },
        head: { x: 7 },
        jaw: { turn: 0.36, y: 7 },
      },
      steps: 5,
    },
    "windup reel": {
      pose: {
        rag: { wide: -1, tall: -1 },
        ...humped(17, 0.14),
        pins: { y: -17 },
        body: { x: -12 },
        lowerFoot: { x: 12 },
        tail: { x: 14 },
        head: { x: 6 },
        jaw: { turn: 0.22, y: 5 },
      },
      steps: 30,
      ease: creep,
    },
    "strike reel": {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { x: 4, tall: -0.1, wide: 0.05 },
        head: { x: 5 },
        jaw: { turn: 0.22, y: 5 },
        upperFoot: { turn: 0.5, y: -6 },
        lowerFoot: { turn: 0.5, y: -6 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { tall: -0.14, wide: 0.02 },
        head: { y: 6 },
        jaw: { turn: 0.15, y: 3 },
      },
      steps: 12,
      ease: easeOut,
    },
    "rest snapped": {
      pose: {
        body: { tall: -0.24, wide: 0.03 },
        head: { y: 8, turn: 0.12 },
        jaw: { turn: 0.2 },
        thimble: { x: -12, turn: -0.7, y: 4 },
      },
      steps: 9,
      ease: easeOut,
    },
  },
  stirs({ foe, time, ahead }) {
    const { mood, moodSteps, attack } = foe
    const out = tapeOf(foe)
    const pieces = Object.fromEntries(
      Array.from({ length: PIECES }, (_, i) => {
        const part = Math.max(0, Math.min(1, out / PIECE - i))
        /** It hums while it is taut. */
        const hum =
          attack === "reel" && mood === "windup"
            ? Math.sin(moodSteps * 2.4 + i * 0.6) * 2.5
            : 0
        return [`tape${i}`, { wide: part - 1, tall: part ? 0 : -1, y: hum }]
      }),
    )
    const isCrawling = mood === "idle" && Math.abs(ahead) > 0.05
    const drawn = isCrawling ? inchOf(foe) : 0
    /** It tastes the air, and its jaw claps. */
    const claps =
      mood === "idle"
        ? Math.max(0, Math.sin(time * 0.033)) ** 8 *
          Math.max(0, Math.sin(time * 0.35))
        : 0
    const pant = mood === "rest" ? Math.sin(moodSteps * 0.2) : 0
    const breath = mood === "idle" ? Math.sin(time * 0.06) * 2 : 0
    const all = humped(drawn * 16 + breath, drawn * 0.24)
    return {
      ...pieces,
      ...all,
      pins: { y: -drawn * 16 - breath },
      lowerFoot: { x: drawn * 22, y: isCrawling ? -drawn * 4 : 0 },
      tail: { x: drawn * 24, turn: Math.sin(time * 0.09) * 0.2 },
      head: { x: -drawn * 14, y: pant * 2 - drawn * 2 },
      jaw: { turn: pant * 0.06 + claps * 0.3 },
    }
  },
  glow: { color: "#b8902a", floor: "#ffe07a" },
  splinters: [TAPE, TAPE_LIGHT, JADE, BRASS, JADE_LIGHT],
}
