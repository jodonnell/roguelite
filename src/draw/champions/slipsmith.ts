import { between, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { overshoot } from "../pose"
import { coronet, dress, GOLD } from "./dress"

const BUTTER = "#ffdc6a"
const VIOLET = "#6a48d8"
const GLOVE = "#fff8ea"

/** A white glove with fat fingers that opens to the right, from its wrist. */
const glove: Glass = [
  {
    points: [
      -8, -9, 6, -13, 14, -24, 21, -21, 20, -12, 34, -15, 37, -8, 24, -3, 37, 2,
      34, 9, 21, 6, 24, 15, 16, 18, 6, 10, -8, 9,
    ],
    colors: [GLOVE],
    light: 1.25,
    outer: 5,
    painted: {
      deep: "#8a7ac8",
      high: "#ffffff",
      round: 10,
      strokes: [
        line([12, -8, 24, -10], 2.4, { strength: 0.7 }),
        line([12, 0, 24, 0], 2.4, { strength: 0.7 }),
        line([12, 6, 22, 5], 2.4, { strength: 0.7 }),
      ],
    },
  },
  {
    points: [-15, -11, -6, -12, -6, 12, -15, 11],
    colors: [VIOLET],
    isSharp: true,
    light: 1.2,
    outer: 4,
    painted: { deep: "#241070", high: "#c8a8ff" },
  },
]

/** A cape that is much too short for a duke. */
const cape: Glass = [
  {
    points: [
      -4, -10, 14, -12, 34, -16, 52, -12, 58, 4, 44, 12, 30, 8, 14, 13, -4, 9,
    ],
    colors: [VIOLET],
    outer: 5,
    painted: {
      deep: "#241070",
      high: "#c8a8ff",
      round: 12,
      strokes: [
        ...between(
          [2, -8, 24, -10, 46, -10],
          [2, 7, 24, 5, 44, 7],
          3,
          (points) => line(points, 2.6, { strength: 0.6 }),
        ),
        wash([50, -8, 54, 6], 7, 0.8, GOLD),
      ],
    },
  },
]

const mustache: Glass = [1, -1].map((way) => ({
  points: limb([0, 0, way * 10, 6, way * 20, 3, way * 25, -7], [6, 7, 5, 2.5]),
  colors: ["#4a2a80"],
  light: 0.9,
  outer: 3.4,
  painted: { deep: "#180a40", high: "#b89aff" },
}))

/** It was a common oilcan once. Now it is a duke, by its own account. */
export const slipsmith = dress("slipsmith", {
  crown: "crown",
  colors: {
    "#8a52d8": BUTTER,
    "#dcb8ff": "#fffbd0",
    "#321a7a": "#b0562c",
    "#5a34b0": VIOLET,
    "#142a6a": "#241070",
    "#7af0e0": "#c8a8ff",
    "#e8b440": "#e8b44a",
    "#fff6b0": "#fff6b8",
    "#8a4a3a": "#8a3a3c",
    "#40408a": "#5a3ab0",
    "#ff8ae0": "#ffe27a",
    "#a03ad0": "#d0802c",
    "#7a2a4a": "#d89a3a",
  },
  parts: {
    rag: {
      at: [-24, -58],
      late: 0.4,
      bends: [2.3, 1.9, 1.7],
      isBehind: true,
      glass: cape,
    },
    crown: {
      on: "can",
      at: [-4, -80],
      late: 0.15,
      hops: 0.6,
      glass: coronet(40, 27, 3, "#7ae0ff"),
    },
    mustache: { on: "can", at: [15, -28], late: 0.3, glass: mustache },
    farGlove: { at: [-18, -36], isBehind: true, late: 0.12, glass: glove },
    nearGlove: { at: [20, -28], late: 0.12, glass: glove },
  },
  poses: {
    idle: {
      pose: {
        dent: { wide: -1, tall: -1 },
        farGlove: { turn: 2.6 },
        nearGlove: { turn: 0.5 },
      },
    },
    "idle hail": {
      pose: {
        dent: { wide: -1, tall: -1 },
        crown: { y: -25, turn: 0.3 },
        nose: { turn: -0.3 },
        farGlove: { turn: 2.6 },
        nearGlove: { turn: 0.9, x: -4 },
      },
      steps: 14,
      ease: overshoot,
    },
    // Its hands stay out of the way while it pumps itself up.
    windup: {
      pose: { farGlove: { turn: 2.6 }, nearGlove: { turn: 0.5 } },
    },
    strike: {
      pose: { farGlove: { turn: 2.2 }, nearGlove: { turn: 0.9 } },
    },
    // It rubs its hands, and gets down.
    "windup trick": {
      pose: {
        dent: { wide: -1, tall: -1 },
        can: { wide: 0.12, tall: -0.14, turn: -0.18, x: -8 },
        nose: { turn: -0.5, x: -8 },
        farGlove: { x: 44, y: -10, turn: 0.2 },
        nearGlove: { x: -6, y: -12, turn: -0.7 },
        lever: { x: -2, turn: -0.5 },
      },
      steps: 14,
      ease: overshoot,
    },
    // On its heels, with both hands out.
    "strike trick": {
      pose: {
        dent: { wide: -1, tall: -1 },
        can: { turn: -0.34, x: -6, y: 4 },
        nose: { turn: 0.5 },
        farFoot: { turn: -0.8, x: 24, y: -4 },
        nearFoot: { turn: -0.8, x: 14, y: -4 },
        farGlove: { x: 50, y: -26, turn: -0.1, wide: 0.15, tall: 0.15 },
        nearGlove: { x: 4, y: 4, wide: 0.2, tall: 0.2 },
        crown: { turn: -0.3, x: -4 },
      },
      steps: 5,
      ease: overshoot,
    },
    rest: {
      pose: {
        dent: { wide: -1, tall: -1 },
        can: { turn: 0.1, tall: -0.05 },
        farGlove: { turn: 2.2 },
        nearGlove: { turn: 0.8 },
      },
      steps: 8,
    },
    // On its back side, with its hands on the floor.
    "rest dazed": {
      pose: {
        can: { wide: -0.14, tall: -0.12, turn: -0.2, x: -8 },
        nose: { turn: 1.05, wide: -0.12 },
        crown: { turn: 0.5, x: 14, y: 6 },
        farGlove: { turn: 1.9, y: 14, x: 6 },
        nearGlove: { turn: 1.3, y: 14 },
        farFoot: { turn: 0.2, x: 6 },
        nearFoot: { turn: -0.25, x: -4 },
      },
      steps: 6,
      ease: overshoot,
    },
  },
  fits: 0.84,
  glow: { color: "#c08a2a", floor: "#ffe27a" },
  splinters: [BUTTER, VIOLET, GLOVE, GOLD, "#fffbd0"],
})
