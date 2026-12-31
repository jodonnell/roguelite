import {
  along,
  between,
  line,
  ring,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import { chick } from "./chick"
import type { FoeGlass } from "./figure"

const WOOD = "#d8742a"
const WOOD_LIGHT = "#ffd070"
const WOOD_DEEP = "#6a1e44"
const VELLUM = "#f6dc9c"
const VELLUM_LIGHT = "#fffbd8"
const VELLUM_DEEP = "#b06a5a"
const TEAL = "#2a9aae"
const TEAL_LIGHT = "#a8f4e0"
const TEAL_DEEP = "#1c2c7c"
const NIGHT = "#1a0a2c"

/** Two holes in its strings. Whoever looks out of them would like to be let out. */
const eyesIn = (look: Look, pupil?: string): Glass => {
  const eye = { color: "#ffb42a", high: "#fff8b8", dark: NIGHT, pupil }
  return [
    ...lampEye({ ...eye, x: -16, y: -8, size: 12, inward: 1 }, look),
    ...lampEye({ ...eye, x: 18, y: -8, size: 12, inward: -1 }, look),
  ]
}

const feathers = (from: number, to: number, long: number): Glass =>
  [0, 1, 2].map((i) => {
    const way = from + ((to - from) * i) / 2
    const far = long * (1 - 0.13 * i)
    const at = (part: number) => [
      Math.cos(way) * far * part,
      Math.sin(way) * far * part,
    ]
    return {
      points: limb(
        [...at(0), ...at(0.5), ...at(0.86), ...at(1)],
        [5, 12, 12, 6],
      ),
      colors: [TEAL],
      light: 1.2,
      outer: 4.6,
      painted: {
        deep: TEAL_DEEP,
        high: TEAL_LIGHT,
        round: 9,
        grain: way,
        strokes: [
          line([...at(0.2), ...at(0.6), ...at(0.94)], 2.8, { strength: 0.8 }),
        ],
      },
    }
  })

const NET = 40
/** Its strings, from edge to edge. */
const strings: Stroke[] = [
  ...between([-32, -46, -32, 46], [32, -46, 32, 46], 5, (points) =>
    line(points, 2.4, { width: [2.4], paint: "#a8603a", strength: 0.75 }),
  ),
  ...between([-NET, -34, NET, -34], [-NET, 38, NET, 38], 6, (points) =>
    line(points, 2.4, { width: [2.4], paint: "#a8603a", strength: 0.75 }),
  ),
]

const mouth = (a: number, b: number): Glass => [
  {
    points: ring(2, 23, a, b).slice(0, 24),
    colors: [NIGHT],
    light: 0.5,
    outer: 2.4,
    painted: {},
  },
]
/** Lips pressed together: it knows what its face is about to do. */
const wince: Glass = [
  {
    points: [
      -14, 20, -7, 25, 0, 19, 7, 25, 16, 19, 16, 25, 7, 31, 0, 25, -7, 31, -14,
      26,
    ],
    colors: [NIGHT],
    light: 0.5,
    outer: 1.6,
    painted: {},
  },
]

/** A racket that hits with its own face, and has never got used to it. */
export const battledore: FoeGlass = {
  scale: 0.57,
  parts: {
    racket: { at: [0, -8], late: 0.04 },
    farWing: {
      on: "racket",
      at: [8, -62],
      late: 0.4,
      points: -0.5,
      glass: feathers(-0.75, 0.15, 58),
    },
    nearWing: {
      on: "racket",
      at: [-8, -62],
      late: 0.4,
      points: Math.PI + 0.5,
      glass: feathers(Math.PI + 0.75, Math.PI - 0.15, 62),
    },
    handle: {
      on: "racket",
      glass: [
        {
          points: [-9, -62, 9, -62, 11, 4, -11, 4],
          colors: [TEAL],
          isSharp: true,
          light: 1.2,
          outer: 5.5,
          painted: {
            deep: TEAL_DEEP,
            high: TEAL_LIGHT,
            round: 9,
            // The ribbon that is wound around its grip.
            strokes: between(
              [-12, -40, 12, -50],
              [-12, 4, 12, -6],
              5,
              (points) => line(points, 2.8, { width: [2.8], strength: 0.85 }),
            ),
          },
        },
        {
          points: ellipse(0, 5, 14, 8, 14),
          colors: [WOOD],
          light: 1.2,
          outer: 5,
          painted: { deep: WOOD_DEEP, high: WOOD_LIGHT, round: 8 },
        },
      ],
    },
    tassel: {
      on: "racket",
      at: [0, 8],
      late: 0.6,
      hangs: true,
      isBehind: true,
      glass: [
        {
          points: [-5, 0, 5, 0, 8, 18, 0, 22, -8, 18],
          colors: [VELLUM],
          light: 1.2,
          outer: 4.4,
          painted: {
            deep: VELLUM_DEEP,
            high: VELLUM_LIGHT,
            round: 6,
            strokes: between([-2, 5, -4, 20], [2, 5, 4, 20], 3, (points) =>
              line(points, 2, { strength: 0.6 }),
            ),
          },
        },
      ],
    },
    head: { on: "racket", at: [0, -112] },
    frame: {
      on: "head",
      glass: [
        {
          points: [-21, 44, 21, 44, 10, 66, -10, 66],
          colors: [WOOD],
          isSharp: true,
          light: 1.15,
          outer: 5.5,
          painted: { deep: WOOD_DEEP, high: WOOD_LIGHT, round: 10 },
        },
        {
          points: ellipse(0, 0, 53, 59, 28),
          colors: [WOOD],
          light: 1.25,
          outer: 6,
          painted: {
            deep: WOOD_DEEP,
            high: WOOD_LIGHT,
            round: 13,
            strokes: [
              line(ring(0, 0, 49, 55, 1.9, 4.3), 2, { strength: 0.55 }),
              line(ring(0, 0, 48, 54, 5, 7.4), 2, { strength: 0.45 }),
              // Where each string comes out.
              ...along(ring(0, 0, 47, 53), 18, (x, y) =>
                spot(ring(x, y, 2).slice(0, 24), "ink", { strength: 0.8 }),
              ),
            ],
          },
        },
        {
          points: ellipse(0, 0, NET, 46, 24),
          colors: [VELLUM],
          outer: 4.4,
          light: 1.4,
          painted: {
            deep: VELLUM_DEEP,
            high: VELLUM_LIGHT,
            round: 16,
            relief: 0.7,
            strokes: [
              ...strings,
              wash(ring(0, 0, 38, 44, 2.6, 5), 9, 0.45),
              // It blushes, as this is all rather embarrassing.
              wash([-26, 15, -21, 16], 9, 0.5, "#f08a5a"),
              wash([27, 15, 31, 14], 8, 0.5, "#f08a5a"),
            ],
          },
        },
      ],
    },
    face: {
      on: "head",
      blinks: true,
      looks: {
        idle: [...eyesIn("calm"), ...mouth(6, 4)],
        windup: [...eyesIn("angry", "#e81c10"), ...wince],
        strike: [...eyesIn("shut"), ...wince],
        rest: [...eyesIn("tired"), ...mouth(7, 5)],
        "windup return": [...eyesIn("wide", "#e81c10"), ...wince],
        "strike return": [...eyesIn("shut"), ...wince],
        "rest missed": [...eyesIn("dazed"), ...mouth(11, 9)],
      },
    },
    // It is held by the scruff, and is not looking forward to this.
    chick: {
      on: "racket",
      at: [48, -56],
      late: 0.2,
      glass: chick("calm"),
      isLost: true,
    },
  },
  poses: {
    idle: { pose: { racket: { turn: 0.08 } } },
    windup: {
      pose: {
        racket: { turn: -0.27, x: -6, y: 0 },
        head: { wide: 0.06, tall: 0.04 },
        chick: { x: 14, y: -8, turn: -0.4 },
      },
      steps: 42,
      ease: creep,
    },
    strike: {
      pose: {
        racket: { turn: 0.22, x: 0 },
        head: { wide: -0.1, tall: 0.02 },
        chick: { wide: -1, tall: -1 },
      },
      steps: 5,
    },
    "idle return": {
      pose: { racket: { turn: 0.05 }, chick: { wide: -1, tall: -1 } },
      steps: 9,
    },
    "idle missed": {
      pose: { racket: { turn: -0.3 }, chick: { wide: -1, tall: -1 } },
      steps: 4,
    },
    "windup return": {
      pose: {
        racket: { turn: -0.27, x: -6 },
        head: { wide: 0.08, tall: 0.05 },
        chick: { wide: -1, tall: -1 },
      },
      steps: 14,
      ease: easeOut,
    },
    rest: {
      pose: { racket: { turn: 0.22 }, chick: { wide: -1, tall: -1 } },
      steps: 12,
    },
    "rest missed": {
      pose: {
        racket: { turn: -0.3, tall: -0.08, wide: 0.06 },
        chick: { wide: -1, tall: -1 },
      },
      steps: 14,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, ahead }) {
    const isDazed = mood === "rest" && attack === "missed"
    const flap = Math.sin(time * (mood === "windup" ? 0.7 : 0.42))
    const wide = isDazed ? 0.08 : 0.45
    /** The strings still hum. */
    const hum = mood === "strike" ? Math.exp(-moodSteps / 5) : 0
    return {
      racket: {
        turn:
          (mood === "idle" ? Math.sin(time * 0.05) * 0.06 : 0) +
          (isDazed ? Math.sin(time * 0.1) * 0.06 : 0) +
          ahead * 0.01,
      },
      head: {
        wide: hum * Math.sin(moodSteps * 1.9) * 0.14,
        tall: -hum * Math.sin(moodSteps * 1.9) * 0.1,
      },
      nearWing: { turn: flap * wide + (isDazed ? -0.6 : 0) },
      farWing: { turn: -flap * wide + (isDazed ? 0.6 : 0) },
      // It would rather not.
      chick: {
        turn: Math.sin(time * 0.5) * 0.12,
        y: mood === "idle" ? Math.sin(time * 0.23) * 3 : 0,
      },
    }
  },
  glow: { color: "#b8702a", floor: "#ffc060" },
  splinters: [WOOD, WOOD_LIGHT, VELLUM, TEAL, TEAL_LIGHT],
}
