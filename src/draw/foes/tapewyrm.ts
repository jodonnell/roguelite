import { LONGEST, tapeOf } from "@/src/sim/foes/tapewyrm"
import {
  along,
  between,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const SCALE = 0.6
const ORCHID = "#8a2090"
const ORCHID_LIGHT = "#ff8ac0"
const ORCHID_DEEP = "#2c0c5c"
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
const PIECE = 60
const PIECES = Math.ceil(LONGEST / PIECE)
/** Its mouth, from the middle of its feet. */
const MOUTH = [0, -62] as const

const mark = (x: number, tall: number): Stroke =>
  line([x, -14, x, -14 + tall], 4.6, { width: [4.6], strength: 0.95 })

const long = PIECE / SCALE
/** Marked like a tape, but for the numbers, on which nobody agrees. */
const piece: Glass = [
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

const foot: Glass = [
  {
    points: limb([18, 0, -8, 3, -34, 0], [9, 7, 6]),
    colors: [JADE],
    light: 1.2,
    outer: 4.6,
    painted: { ...jade, round: 7 },
  },
  // A pad that sticks to walls, and to anything else that it touches.
  {
    points: ellipse(-38, 0, 7, 13, 12),
    colors: [JADE],
    light: 1.3,
    outer: 4.4,
    painted: {
      ...jade,
      round: 7,
      strokes: between([-43, -6, -34, -6], [-43, 6, -34, 6], 3, (points) =>
        line(points, 2.2, { width: [2.2], strength: 0.6 }),
      ),
    },
  },
]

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

/** A tailor's tape that has read about dragons. */
export const tapewyrm: FoeGlass = {
  scale: SCALE,
  // All of its tape would be squashed with it.
  gives: 0,
  parts: {
    ...tape,
    body: { at: [0, -60] },
    tail: {
      on: "body",
      at: [-30, 30],
      late: 0.5,
      points: Math.PI * 0.8,
      isBehind: true,
      glass: [
        {
          points: limb([0, 0, -18, 14, -8, 26, 8, 18], [11, 10, 8, 5]),
          colors: [JADE],
          light: 1.2,
          outer: 5,
          painted: {
            ...jade,
            round: 8,
            strokes: along([-4, 4, -16, 14, -8, 24], 4, (x, y, way) =>
              line(
                [
                  x - Math.sin(way) * 8,
                  y + Math.cos(way) * 8,
                  x + Math.sin(way) * 8,
                  y - Math.cos(way) * 8,
                ],
                2.2,
                { width: [2.2], strength: 0.6 },
              ),
            ),
          },
        },
      ],
    },
    upperFoot: { on: "body", at: [-20, -24], glass: foot },
    lowerFoot: { on: "body", at: [-20, 24], glass: foot },
    pins: {
      on: "body",
      late: 0.15,
      glass: [
        ...pin(-24, -30, -2.2),
        ...pin(-6, -38, -1.8),
        ...pin(12, -38, -1.4),
      ],
    },
    drum: {
      on: "body",
      glass: [
        {
          points: ellipse(-6, 0, 43, 45, 22),
          colors: [ORCHID],
          light: 1.1,
          outer: 6,
          painted: {
            deep: ORCHID_DEEP,
            high: ORCHID_LIGHT,
            round: 26,
            hatch: 0.12,
            strokes: [
              line(ring(-6, 0, 37, 39), 2.4, {
                width: [2.4],
                paint: TAPE,
                strength: 0.8,
              }),
              // Its head throws its shadow on it.
              wash([22, -26, 26, 0, 20, 22], 13, 0.5),
            ],
          },
        },
      ],
    },
    spool: {
      on: "body",
      at: [-10, 4],
      glass: [
        {
          points: ellipse(0, 0, 23, 23, 16),
          colors: [BRASS],
          light: 1.25,
          outer: 4.4,
          painted: {
            ...brass,
            round: 9,
            strokes: Array.from({ length: 5 }, (_, i) => {
              const way = (i / 5) * Math.PI * 2 + 0.4
              return spot(
                round(Math.cos(way) * 14, Math.sin(way) * 14, 3.8),
                "ink",
                { strength: 0.85 },
              )
            }),
          },
        },
        {
          points: ellipse(0, 0, 6.5, 6.5, 12),
          colors: [BRASS],
          light: 1.4,
          outer: 3,
          painted: { ...brass, round: 6 },
        },
      ],
    },
    head: { on: "body", at: [18, -4], late: 0.08, nods: 0.25 },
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
      at: [2, -32],
      late: 0.12,
      hops: 0.5,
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
    // It takes a deep breath, and aims along its nose.
    windup: {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { x: -8, wide: 0.05, tall: 0.05 },
        head: { x: -14 },
        jaw: { turn: 0.32, y: 5 },
        thimble: { turn: -0.2 },
        spool: { turn: -2.4 },
      },
      steps: 36,
      ease: creep,
    },
    strike: {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { x: 4, wide: 0.05, tall: -0.05 },
        head: { x: 5 },
        jaw: { turn: 0.36, y: 7 },
        spool: { turn: 9 },
      },
      steps: 5,
    },
    "windup reel": {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { x: -6, wide: 0.12, tall: -0.08 },
        head: { x: 6 },
        jaw: { turn: 0.22, y: 5 },
        upperFoot: { x: -2, wide: 0.1 },
        lowerFoot: { x: -2, wide: 0.1 },
      },
      steps: 14,
      ease: overshoot,
    },
    "strike reel": {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { x: 2, wide: 0.1, tall: -0.1 },
        head: { x: 5 },
        jaw: { turn: 0.22, y: 5 },
        upperFoot: { turn: 0.5, x: 6 },
        lowerFoot: { turn: -0.5, x: 6 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { tall: -0.06, wide: 0.03, y: 2 },
        head: { y: 6 },
        jaw: { turn: 0.15, y: 3 },
      },
      steps: 12,
      ease: easeOut,
    },
    "rest snapped": {
      pose: {
        body: { turn: 0.25, tall: -0.12, wide: 0.05, y: 12 },
        head: { y: 8, turn: 0.15 },
        jaw: { turn: 0.3, y: 5 },
        thimble: { x: -12, turn: -0.7, y: 4 },
        upperFoot: { turn: -0.4 },
        lowerFoot: { turn: 0.3, y: -6 },
      },
      steps: 9,
      ease: easeOut,
    },
  },
  stirs({ foe, time, down }) {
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
    const isClimbing = mood === "idle" && Math.abs(down) > 0.5
    const step = isClimbing ? Math.sin(time * 0.5) : 0
    const isCalm = mood === "idle"
    const breath = isCalm ? Math.sin(time * 0.06) : 0
    /** It tastes the air, and its jaw claps. */
    const claps = isCalm
      ? Math.max(0, Math.sin(time * 0.033)) ** 8 *
        Math.max(0, Math.sin(time * 0.35))
      : 0
    const pant = mood === "rest" ? Math.sin(moodSteps * 0.2) : 0
    return {
      ...pieces,
      upperFoot: { y: step * 7 },
      lowerFoot: { y: -step * 7 },
      spool: {
        turn:
          mood === "strike" && attack
            ? -moodSteps * 0.5
            : down * 2 + breath * 0.5,
      },
      jaw: { turn: pant * 0.06 + claps * 0.3 },
      head: { x: breath * 3, turn: breath * 0.05 - claps * 0.06 },
      tail: { turn: Math.sin(time * 0.09) * 0.32 },
      pins: { turn: Math.sin(time * 0.06 - 0.8) * (isCalm ? 0.07 : 0) },
      body: { turn: step * 0.08, wide: breath * 0.02, tall: breath * 0.03 },
    }
  },
  glow: { color: "#8a3ab0", floor: "#e08aff" },
  splinters: [ORCHID, JADE, TAPE, BRASS, JADE_LIGHT],
}
