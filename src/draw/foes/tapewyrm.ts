import type { Foe } from "@/src/sim/foes/foe"
import { AIMS, PULLS } from "@/src/sim/foes/tapewyrm"
import { along, line, round, spot, type Stroke, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { isWincing } from "./flinch"
import { lamps } from "./lamps"
import { NO_LEAD } from "./pieces"
import {
  LONG,
  PIECES,
  ROLL_UP,
  ROLLS,
  stirTapewyrm,
  TAPEWYRM_SCALE,
} from "./tapewyrmStirs"

const JADE = "#128a62"
const JADE_LIGHT = "#b4f878"
const JADE_DEEP = "#0c2c68"
const TAPE = "#f6cc4a"
const TAPE_DEEP = "#a85a3a"
const TAPE_LIGHT = "#fffbc8"
const BRASS = "#eaa632"
const BRASS_DEEP = "#7a3440"
const NIGHT = "#150a2c"

const mark = (x: number, tall: number): Stroke =>
  line([x, -12, x, -12 + tall], 3.8, { width: [3.8], strength: 0.95 })

/** Marked like a tape, but for the numbers, on which nobody agrees. */
export const piece: Glass = [
  {
    points: [-1, -12, LONG + 1, -12, LONG + 1, 12, -1, 12],
    colors: [TAPE],
    isSharp: true,
    light: 1.4,
    outer: 3.4,
    painted: {
      deep: TAPE_DEEP,
      high: TAPE_LIGHT,
      round: 6,
      relief: 0.5,
      grain: 0,
      strokes: [
        mark(LONG * 0.25, 8),
        mark(LONG * 0.5, 14),
        mark(LONG * 0.75, 8),
        mark(LONG * 0.98, 21),
      ],
    },
  },
]

const tape = Object.fromEntries(
  Array.from({ length: PIECES }, (_, i) => [
    `tape${i}`,
    { glass: piece, isLost: true },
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
    points: [-9, -17, 7, -17, 11, -6, 19, -3, 18, 1, -11, 1],
    colors: [JADE],
    light: 1.2,
    outer: 4.4,
    painted: {
      ...jade,
      round: 7,
      strokes: [
        line([9, -4, 8, 0], 1.8, { strength: 0.6 }),
        line([14, -3, 13, 0], 1.8, { strength: 0.6 }),
      ],
    },
  },
]

/** A roll of its own tape, seen from the side, and marked along its back. */
const roll: Glass = [
  {
    points: ellipse(0, 0, 24, 29, 20),
    colors: [TAPE],
    light: 1.25,
    outer: 4.8,
    painted: {
      deep: TAPE_DEEP,
      high: TAPE_LIGHT,
      round: 19,
      strokes: [
        line([-15, -23, -12, -12], 3.8, { width: [3.8], strength: 0.9 }),
        line([-5, -28, -4, -10], 3.8, { width: [3.8], strength: 0.9 }),
        line([6, -28, 5, -15], 3.8, { width: [3.8], strength: 0.9 }),
        line([16, -23, 13, -12], 3.8, { width: [3.8], strength: 0.9 }),
        // It is wound up in there.
        line(
          [-13, 12, -16, -1, -5, -7, 9, -4, 11, 9, 1, 15, -7, 8, -2, 1, 4, 5],
          2.2,
          { paint: TAPE_DEEP, strength: 0.7 },
        ),
        wash([-15, 19, 0, 25, 15, 19], 8, 0.45, TAPE_DEEP),
      ],
    },
  },
]

const rolls = Object.fromEntries(
  Array.from({ length: ROLLS }, (_, i) => [
    `roll${i}`,
    // Each second one is lit by those beside it.
    { at: [0, -ROLL_UP] as const, isInner: i % 2 === 1, glass: roll },
  ]),
)

/** Dressmaker's pins, along its back where a dragon has its spines. */
const PINNED = [1, 2, 3, 4, 5]
const pin: Glass = [
  {
    points: limb([0, 8, 0, -16], [2.4, 2]),
    colors: ["#cfd6ee"],
    light: 1.2,
    outer: 2.4,
    painted: {},
  },
  {
    points: round(0, -20, 6.4),
    colors: [BRASS],
    light: 1.35,
    outer: 3.2,
    painted: { ...brass, round: 6 },
  },
]
const pins = Object.fromEntries(
  PINNED.map((i) => [
    `pin${i}`,
    {
      on: `roll${i}`,
      at: [-2, -25],
      isBehind: true,
      late: 0.3,
      isInner: true,
      glass: pin,
    },
  ]),
) satisfies FoeGlass["parts"]

const brow = (way: 1 | -1): Glass => [
  {
    points: [-15, 4, -12, -6, 1, -9, 14, -4, 16, 5, 1, 1].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: [JADE],
    light: 1.15,
    outer: 3.8,
    painted: { ...jade, round: 6 },
  },
]

/** What it leaves behind where it has just been, back from 0. */
const streak = (y: number, long: number, tall: number): Shape => ({
  points: [0, y - tall, -long * 0.4, y - tall * 0.7, -long, y, 0, y + tall],
  colors: [TAPE],
  light: 1.15,
  outer: NO_LEAD,
  painted: { deep: BRASS, high: TAPE_LIGHT, round: 8 },
})

const curl = (x: number, y: number, size: number, way: 1 | -1): Shape => {
  const turn = (i: number) => (i / 9) * Math.PI * 1.75 + 0.5
  return {
    points: limb(
      Array.from({ length: 10 }, (_, i) => [
        x + Math.cos(turn(i)) * size * way,
        y + Math.sin(turn(i)) * size * 0.8,
      ]).flat(),
      [6.5],
    ),
    colors: [TAPE],
    light: 1.3,
    outer: 3.6,
    painted: {
      deep: TAPE_DEEP,
      high: TAPE_LIGHT,
      round: 6,
      strokes: [2, 4, 6].map((i) =>
        line(
          [0.75, 1.05].flatMap((far) => [
            x + Math.cos(turn(i)) * size * far * way,
            y + Math.sin(turn(i)) * size * 0.8 * far,
          ]),
          3,
          { width: [3], strength: 0.85 },
        ),
      ),
    },
  }
}

/** Gone, until a pose brings it. */
const HIDDEN = { tall: -1, wide: -1 }
/** All of its pins at once: how far they lie back, and how long they look. */
const pinned = (back: number, tall = 0) =>
  Object.fromEntries(
    PINNED.map((i) => [
      `pin${i}`,
      { turn: -back * (1 + (3 - i) * 0.06), tall },
    ]),
  )
/** Its brows go up by so much, and frown by so much. */
const brows = (up: number, frown: number) => ({
  browNear: { y: -up, turn: frown },
  browFar: { y: -up, turn: -frown },
})
const whole = { rag: HIDDEN, loops: HIDDEN }

/** Its face acts: it is startled, takes aim, and is startled by what comes up. */
const looksNow = (foe: Foe): string => {
  const { mood, moodSteps, attack } = foe
  if (foe.isAsleep || (isWincing(foe) && mood !== "strike")) return "asleep"
  if (mood === "windup") {
    const { gathers, tells } =
      attack === "reel"
        ? { gathers: PULLS.digs, tells: PULLS.tells }
        : { gathers: AIMS.gathers, tells: AIMS.tells }
    return moodSteps < gathers || moodSteps >= tells ? "wide" : "angry"
  }
  if (mood === "strike") return attack === "reel" ? "wide" : "angry"
  if (mood === "rest")
    return attack === "snapped" || (attack === "reel" && moodSteps < 44)
      ? "dazed"
      : "tired"
  return "idle"
}

/** A tailor's tape that has read about dragons, and walks as an inchworm does. */
export const tapewyrm: FoeGlass = {
  scale: TAPEWYRM_SCALE,
  tells: true,
  grimaces: true,
  // All of its tape would be squashed with it.
  gives: 0,
  parts: {
    dash: {
      light: TAPE,
      shine: 0.4,
      glass: [streak(-13, 120, 7), streak(0, 170, 8), streak(13, 105, 7)],
    },
    tail: {
      late: 0.25,
      bends: [3.7, 4.1, 4.5, 4.9, 5.3, 5.6],
      glass: [
        {
          points: [0, -11, 20, -9, 40, -6, 46, 0, 40, 6, 20, 9, 0, 11],
          colors: [JADE],
          light: 1.2,
          outer: 4.4,
          painted: { ...jade, round: 8 },
        },
        {
          points: round(48, 0, 9),
          colors: [BRASS],
          light: 1.35,
          outer: 3.6,
          painted: {
            ...brass,
            round: 7,
            strokes: [
              spot(round(46, 0, 1.6), "ink"),
              spot(round(51, 0, 1.6), "ink"),
            ],
          },
        },
      ],
    },
    hindFar: { isInner: true, glass: foot },
    foreFar: { isInner: true, glass: foot },
    loops: {
      at: [-20, -40],
      late: 0.2,
      isLost: true,
      glass: [curl(-42, -6, 22, 1), curl(40, -2, 20, -1), curl(0, -16, 28, 1)],
    },
    ...rolls,
    hindNear: { isInner: true, glass: foot },
    foreNear: { isInner: true, glass: foot },
    ...pins,
    maw: {
      isInner: true,
      nods: 0.14,
      glass: [
        {
          points: [-4, -4, 52, -6, 50, 24, 24, 26, 0, 14],
          colors: [NIGHT],
          light: 0.5,
          outer: 3,
          painted: {
            strokes: [wash([10, 16, 30, 20, 44, 14], 9, 0.8, "#c8407a")],
          },
        },
      ],
    },
    ember: {
      light: TAPE,
      shine: 0.3,
      glass: [
        {
          points: ellipse(0, 0, 13, 7, 16),
          colors: [TAPE],
          light: 1.8,
          outer: NO_LEAD,
          painted: { deep: BRASS, high: "#ffffff", round: 11 },
        },
      ],
    },
    jaw: {
      isInner: true,
      nods: 0.14,
      glass: [
        {
          points: [-10, -4, 30, -3, 48, -4, 50, 7, 32, 20, 2, 19, -10, 10],
          colors: [JADE],
          light: 1,
          outer: 4.8,
          painted: {
            ...jade,
            round: 11,
            strokes: [line([4, 10, 22, 12, 40, 6], 2, { strength: 0.4 })],
          },
        },
      ],
    },
    ...tape,
    // The brass at the end of it, which catches on walls.
    hook: {
      isLost: true,
      glass: [
        {
          points: [-7, -15, 4, -15, 6, 0, 4, 20, -2, 20, -4, 15, -7, 15],
          colors: [BRASS],
          isSharp: true,
          light: 1.35,
          outer: 3.6,
          painted: {
            ...brass,
            round: 5,
            strokes: [
              spot(round(-1, -7, 2), "ink"),
              spot(round(-1, 6, 2), "ink"),
            ],
          },
        },
      ],
    },
    head: { nods: 0.14 },
    // What is left of a tape that has snapped, or has hardly any breath.
    rag: {
      on: "head",
      at: [34, 11],
      late: 0.3,
      bends: [0.3, 0.3, -0.15, -0.3],
      isLost: true,
      glass: [
        {
          points: [0, -9, 46, -9, 40, -3, 49, 2, 41, 9, 0, 9],
          colors: [TAPE],
          isSharp: true,
          light: 1.35,
          outer: 3.6,
          painted: {
            deep: TAPE_DEEP,
            high: TAPE_LIGHT,
            round: 6,
            strokes: [10, 20, 30].map((x) =>
              line([x, -9, x, x === 20 ? 4 : -1], 3, { width: [3] }),
            ),
          },
        },
      ],
    },
    // The corner of its mouth, from behind which its tape comes.
    cheek: {
      on: "head",
      isInner: true,
      glass: [
        {
          points: [-24, 0, -4, -4, 12, 2, 15, 12, 6, 22, -10, 20, -22, 12],
          colors: [JADE],
          light: 1.05,
          outer: 4.4,
          painted: { ...jade, round: 10 },
        },
      ],
    },
    skull: {
      on: "head",
      glass: [
        {
          points: [
            -24, -28, -6, -38, 20, -38, 40, -28, 52, -14, 55, -2, 49, 6, 2, 9,
            -22, 5,
          ],
          colors: [JADE],
          light: 1.1,
          outer: 4.8,
          painted: {
            ...jade,
            round: 17,
            strokes: [
              spot(round(46, -10, 2.6, 2), "ink"),
              line([41, -15, 47, -16, 51, -11], 2, { strength: 0.6 }),
              line([4, 3, 24, 3, 46, 0], 2.2, { strength: 0.5 }),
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
      isInner: true,
      blinks: true,
      wears: looksNow,
      looks: {
        idle: lamps(EYES, "calm"),
        angry: lamps(EYES, "angry"),
        wide: lamps(EYES, "wide"),
        tired: lamps(EYES, "tired"),
        dazed: lamps(EYES, "dazed"),
        asleep: lamps(EYES, "shut"),
      },
    },
    browNear: { on: "head", at: [-1, -28], isInner: true, glass: brow(-1) },
    browFar: { on: "head", at: [29, -27], isInner: true, glass: brow(1) },
    // A thimble, worn as a crown.
    thimble: {
      on: "head",
      at: [6, -32],
      late: 0.12,
      hops: 0.15,
      glass: [
        {
          points: [-16, 2, -12, -20, -5, -26, 7, -26, 13, -20, 17, 2],
          colors: [BRASS],
          light: 1.3,
          outer: 4.6,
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
  },
  poses: {
    idle: {
      pose: { ...whole, ...pinned(0.75, -0.2), ...brows(0, -0.1) },
      steps: 18,
    },
    windup: {
      // Its thimble hops, and its pins stand up.
      pose: {
        ...whole,
        ...pinned(0, 0.3),
        ...brows(9, -0.2),
        thimble: { y: -10, turn: -0.3 },
      },
      steps: 5,
      next: [
        {
          after: AIMS.gathers,
          steps: 16,
          ease: overshoot,
          pose: {
            ...whole,
            ...pinned(0, 0.15),
            ...brows(-5, 0.35),
            thimble: { turn: 0.16 },
          },
        },
        {
          after: AIMS.tells,
          steps: 6,
          ease: easeOut,
          pose: {
            ...whole,
            ...pinned(-0.1, 0.5),
            ...brows(7, 0.1),
            thimble: { y: -5, turn: -0.5 },
          },
        },
      ],
    },
    strike: {
      pose: {
        ...whole,
        ...pinned(1.25, 0),
        ...brows(-4, 0.4),
        thimble: { turn: -0.25 },
      },
      steps: 4,
    },
    "windup reel": {
      pose: {
        ...whole,
        ...pinned(-0.5, 0.1),
        ...brows(8, -0.1),
        thimble: { y: -6, turn: 0.3 },
      },
      steps: 4,
      next: [
        {
          after: PULLS.digs,
          steps: 12,
          pose: { ...whole, ...pinned(0.3, 0), ...brows(-5, 0.35) },
        },
        {
          after: PULLS.tells,
          steps: 6,
          ease: easeOut,
          pose: {
            ...whole,
            ...pinned(-0.1, 0.4),
            ...brows(9, -0.1),
            thimble: { y: -4, turn: 0.3 },
          },
        },
      ],
    },
    "strike reel": {
      pose: {
        ...whole,
        ...pinned(1.35, 0),
        ...brows(8, -0.3),
        thimble: { turn: -0.55, x: -4 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        loops: HIDDEN,
        rag: { wide: -0.42, tall: -0.1 },
        ...pinned(1.2, -0.3),
        ...brows(-1, -0.3),
        thimble: { turn: 0.3, x: 6 },
      },
      steps: 14,
      ease: easeIn,
      next: [
        {
          after: 62,
          steps: 14,
          pose: { ...whole, ...pinned(0.9, -0.25), ...brows(0, -0.1) },
        },
      ],
    },
    "rest snapped": {
      pose: {
        loops: HIDDEN,
        rag: { wide: 0.25 },
        ...pinned(-0.5, 0.3),
        ...brows(10, -0.3),
        thimble: { y: -24, turn: -1.4, x: -14 },
      },
      steps: 6,
      next: [
        {
          after: 8,
          steps: 9,
          ease: overshoot,
          pose: {
            loops: {},
            rag: {},
            pin1: { turn: -1.3 },
            pin2: { turn: 0.9 },
            pin3: { turn: -0.6 },
            pin4: { turn: 1.2 },
            pin5: { turn: -1.1 },
            ...brows(2, -0.35),
            thimble: { turn: 0.55, x: 10, y: 5 },
          },
        },
        {
          after: 98,
          steps: 16,
          ease: easeIn,
          pose: { ...whole, ...pinned(0.75, -0.2), ...brows(0, 0) },
        },
      ],
    },
  },
  stirs: stirTapewyrm,
  glow: { color: "#b8902a", floor: "#ffe07a" },
  splinters: [TAPE, TAPE_LIGHT, JADE, BRASS, JADE_LIGHT],
}
