import {
  between,
  line,
  ring,
  spot,
  type Stroke,
  turnedOver,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"

const LEAF = "#5ab83e"
const LEAF_LIGHT = "#e8ff8a"
const LEAF_DEEP = "#0e4a52"
const SILK = "#dfe8ff"
const SILK_LIGHT = "#fffdec"
const SILK_DEEP = "#7070d8"
const GOLD = "#f2b030"
const NIGHT = "#12122e"

const eyesIn = (look: Look, pupil?: string): Glass => {
  const eye = { color: "#ffb82a", high: "#fff6b0", pupil }
  return [
    ...lampEye({ ...eye, x: -10, y: -4, size: 9.5, inward: 1 }, look),
    ...lampEye({ ...eye, x: 14, y: -4, size: 9.5, inward: -1 }, look),
  ]
}

/** A round cloud of so many tufts. */
const cloud = (tufts: number, far: number, turn: number): Shape["points"] =>
  Array.from({ length: tufts * 2 }, (_, i) => {
    const way = turn + (i / (tufts * 2)) * Math.PI * 2
    const reach = i % 2 ? far * 0.92 : far
    return [Math.cos(way) * reach, Math.sin(way) * reach]
  }).flat()

/** Each hair is the stalk of a parachute, with a small star at its end. */
const hairs = (tufts: number, far: number, turn: number): Stroke[] =>
  Array.from(
    { length: tufts },
    (_, i) => turn + (i / tufts) * Math.PI * 2,
  ).flatMap((way) => {
    const at = (reach: number, aside = 0) => [
      Math.cos(way + aside) * far * reach,
      Math.sin(way + aside) * far * reach,
    ]
    return [
      line([...at(0.4), ...at(0.68)], 2.4, {
        paint: "#5a58c0",
        strength: 0.8,
      }),
      ...[-0.13, 0, 0.13].map((aside) =>
        line([...at(0.68), ...at(0.9, aside)], 2, {
          paint: "#5a58c0",
          strength: 0.7,
        }),
      ),
    ]
  })

const hair = (
  tufts: number,
  far: number,
  turn: number,
  outer: number,
): Glass => [
  {
    points: cloud(tufts, far, turn),
    colors: [SILK],
    light: 1.62,
    outer,
    painted: {
      deep: SILK_DEEP,
      high: SILK_LIGHT,
      round: far * 0.42,
      relief: 0.7,
      strokes: hairs(tufts, far, turn),
    },
  },
]

const LEAF_VEINS: readonly Stroke[] = [
  line([2, 0, 20, -1, 40, -2], 3, { strength: 0.7 }),
  line([14, 0, 22, -8], 2.2, { strength: 0.55 }),
  line([16, 0, 24, 8], 2.2, { strength: 0.55 }),
]
const leaf = (way: 1 | -1): Glass => [
  {
    points: [0, -6, 20, -14, 30, -6, 44, -2, 34, 6, 26, 14, 12, 9, 0, 6].map(
      (value, i) => (i % 2 ? value : value * way),
    ),
    colors: [LEAF],
    light: 1.55,
    outer: 5,
    painted: {
      deep: LEAF_DEEP,
      high: LEAF_LIGHT,
      round: 8,
      strokes: way > 0 ? LEAF_VEINS : turnedOver(LEAF_VEINS),
    },
  },
]

/** Curled up at both ends, and waxed each morning. */
const moustache: Shape = {
  points: [
    1, 9, 10, 6, 20, 10, 28, 2, 25, 16, 12, 19, 2, 13, -8, 19, -21, 16, -25, 2,
    -17, 10, -7, 6,
  ],
  colors: [SILK],
  light: 1.55,
  outer: 3.4,
  painted: {
    deep: SILK_DEEP,
    high: SILK_LIGHT,
    round: 5,
    strokes: [
      line([4, 11, 14, 13, 24, 8], 1.8, { strength: 0.6 }),
      line([-1, 11, -10, 13, -21, 8], 1.8, { strength: 0.6 }),
    ],
  },
}
const moan: Glass = [
  moustache,
  {
    points: ring(3, 23, 6, 5).slice(0, 24),
    colors: [NIGHT],
    light: 0.5,
    outer: 2,
    painted: {},
  },
]
/** The rim of its monocle, and the light on its glass. */
const monocle: Glass = [
  {
    points: ring(14, -4, 15, 15.5).slice(0, 24),
    colors: ["#dcffb0"],
    light: 1.6,
    outer: 2.6,
    painted: {
      deep: "#5ac07a",
      high: "#fffff0",
      round: 6,
      strokes: [line(ring(14, -4, 12.4), 3.6, { width: [3.6], paint: GOLD })],
    },
  },
]
const facing = (look: Look, pupil?: string): Glass => [
  ...monocle,
  ...eyesIn(look, pupil),
]

/** A dandelion that has never yet been seen without its hair, as far as it knows. */
export const dandelord: FoeGlass = {
  scale: 0.6,
  parts: {
    stem: {
      at: [0, -78],
      late: 0.35,
      hangs: true,
      points: Math.PI / 2,
      glass: [
        {
          points: limb([0, 0, 3, 34, -5, 58, 6, 74], [9, 8, 7, 4]),
          colors: [LEAF],
          light: 1.55,
          outer: 5,
          painted: {
            deep: LEAF_DEEP,
            high: LEAF_LIGHT,
            round: 8,
            strokes: [
              line([-2, 14, 0, 34, -8, 58, 2, 70], 2.2, { strength: 0.6 }),
              wash([0, 4, 1, 14], 9, 0.5),
            ],
          },
        },
      ],
    },
    nearLeaf: { at: [-4, -62], late: 0.3, points: Math.PI, glass: leaf(-1) },
    farLeaf: { at: [4, -62], late: 0.3, points: 0, glass: leaf(1) },
    head: { at: [0, -102], late: 0.06 },
    outerHair: { on: "head", isLost: true, glass: hair(17, 55, 0.1, 5) },
    innerHair: { on: "head", isLost: true, glass: hair(11, 38, 0.3, 2) },
    ruff: {
      on: "head",
      at: [0, 24],
      glass: [
        {
          points: [
            -26, -6, -14, -10, 0, -8, 14, -10, 26, -6, 18, 2, 14, 12, 6, 5, 0,
            14, -6, 5, -14, 12, -18, 2,
          ],
          colors: [LEAF],
          isSharp: true,
          light: 1.55,
          outer: 4.6,
          painted: {
            deep: LEAF_DEEP,
            high: LEAF_LIGHT,
            round: 6,
            strokes: between([-14, -8, -13, 8], [14, -8, 13, 8], 3, (points) =>
              line(points, 2.2, { strength: 0.6 }),
            ),
          },
        },
      ],
    },
    skull: {
      on: "head",
      glass: [
        {
          points: ellipse(1, 3, 29, 28, 18),
          colors: ["#b4ec4e"],
          light: 1.9,
          outer: 5,
          painted: {
            deep: "#3aa04e",
            high: "#fcffb0",
            round: 19,
            relief: 0.8,
            // Where its hair was, there are only the holes for it.
            strokes: [-10, 0, 10].map((x) =>
              spot(ring(x, -18 + Math.abs(x) * 0.12, 1.8).slice(0, 24), "ink", {
                strength: 0.7,
              }),
            ),
          },
        },
      ],
    },
    face: {
      on: "head",
      blinks: true,
      looks: {
        idle: facing("calm"),
        windup: facing("angry", "#e81c10"),
        strike: facing("shut"),
        rest: facing("tired"),
        "idle blown": eyesIn("wide"),
        "rest blown": eyesIn("wide"),
      },
    },
    beard: {
      on: "head",
      looks: { idle: [moustache], "rest blown": moan, "idle blown": moan },
    },
  },
  poses: {
    idle: { pose: { head: { turn: 0.06 } } },
    // A breath that goes all the way down to its root.
    windup: {
      pose: {
        head: { y: -7, turn: -0.12 },
        outerHair: { wide: 0.14, tall: 0.14 },
        innerHair: { wide: 0.2, tall: 0.2 },
        nearLeaf: { turn: 0.7 },
        farLeaf: { turn: -0.7 },
        beard: { wide: 0.2, y: -3 },
        stem: { tall: 0.04 },
      },
      steps: 44,
      ease: creep,
    },
    strike: {
      pose: {
        head: { y: 9, wide: 0.05, tall: -0.08 },
        outerHair: { wide: -1, tall: -1 },
        innerHair: { wide: -1, tall: -1 },
        nearLeaf: { turn: -0.6 },
        farLeaf: { turn: 0.6 },
        beard: { wide: -0.1, y: 3 },
      },
      steps: 6,
      ease: overshoot,
    },
    rest: {
      pose: {
        head: { y: 6, turn: 0.1 },
        outerHair: { wide: -1, tall: -1 },
        innerHair: { wide: -1, tall: -1 },
        nearLeaf: { turn: -0.4 },
        farLeaf: { turn: 0.4 },
      },
      steps: 10,
      ease: easeOut,
    },
    "idle blown": {
      pose: {
        head: { x: 3, turn: 0.2 },
        outerHair: { wide: -1, tall: -1 },
        innerHair: { wide: -1, tall: -1 },
      },
      steps: 3,
    },
    // Both hands over its head, where there is nothing any more.
    "rest blown": {
      pose: {
        head: { y: 10, tall: -0.05 },
        outerHair: { wide: -1, tall: -1 },
        innerHair: { wide: -1, tall: -1 },
        nearLeaf: { y: -36, turn: 1.05, x: -22 },
        farLeaf: { y: -36, turn: -1.05, x: 22 },
      },
      steps: 9,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time }) {
    const isBald = mood === "rest" && attack === "blown"
    const sway = Math.sin(time * 0.055)
    const shiver =
      mood === "windup" && moodSteps > 26 ? Math.sin(time * 2.1) * 1.6 : 0
    return {
      head: {
        x: shiver + (isBald ? Math.sin(time * 0.9) * 1.4 : 0),
        turn: sway * 0.05,
      },
      outerHair: { turn: sway * 0.12 },
      innerHair: { turn: -sway * 0.16 },
      nearLeaf: { turn: mood === "idle" ? sway * 0.25 : 0 },
      farLeaf: { turn: mood === "idle" ? -sway * 0.25 : 0 },
      beard: { turn: Math.sin(time * 0.13) * 0.05 },
    }
  },
  glow: { color: "#8a9af0", floor: "#cfe0ff" },
  splinters: [SILK, SILK_LIGHT, LEAF, LEAF_LIGHT, GOLD],
}
