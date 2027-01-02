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

const HIDDEN = { wide: -1, tall: -1 }
/** As it is while it neither pumps nor has run into something. */
const STANDS = {
  dent: HIDDEN,
  belly: HIDDEN,
  gulp1: HIDDEN,
  gulp2: HIDDEN,
}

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
    "#6a38e0": "#e8a83a",
    "#1e0c66": "#8a3a2c",
    "#dcb4ff": "#fff2b0",
    "#b07af0": "#ffe89a",
    "#7a2a4a": "#d89a3a",
  },
  parts: {
    cape: {
      on: "can",
      at: [-30, -64],
      late: 0.3,
      bends: [1.95, 1.7, 1.6],
      isBehind: true,
      glass: cape,
    },
    crown: {
      on: "can",
      at: [-38, -72],
      late: 0.15,
      hops: 0.6,
      glass: coronet(46, 31, 3, "#7ae0ff"),
    },
    mustache: { on: "face", at: [13, 20], late: 0.3, glass: mustache },
    farGlove: {
      on: "can",
      at: [50, -40],
      isBehind: true,
      late: 0.12,
      glass: glove,
    },
    nearGlove: { on: "arm", at: [48, 0], glass: glove },
  },
  poses: {
    idle: { pose: { dent: HIDDEN, farGlove: { turn: 0.7 } } },
    "idle hail": {
      pose: {
        ...STANDS,
        crown: { y: -25, turn: 0.3 },
        nose: { turn: 0.2 },
        arm: { turn: -1.3 },
        rag: { turn: 1.3 },
        farGlove: { turn: 0.7 },
      },
      steps: 14,
      ease: overshoot,
    },
    // That hand stays out of the way while the other one pumps.
    windup: { pose: { farGlove: { turn: 0.5 } } },
    strike: { pose: { farGlove: { turn: -0.3 } } },
    // It rubs its hands, and gets down.
    "windup trick": {
      pose: {
        ...STANDS,
        can: { wide: 0.12, tall: -0.16, turn: -0.18, x: -8 },
        nose: { turn: -0.6 },
        nose2: { turn: -0.4 },
        nose3: { turn: 0.3 },
        tip: { turn: 0.3 },
        arm: { turn: 0.35 },
        rag: { turn: -0.35 },
        farGlove: { x: -26, y: 6, turn: -2.6 },
      },
      steps: 14,
      ease: overshoot,
    },
    // On its heels, with both hands out.
    "strike trick": {
      pose: {
        ...STANDS,
        can: { turn: -0.34, x: -6, y: 4 },
        nose: { turn: -0.5 },
        nose2: { turn: -0.5 },
        nose3: { turn: -0.3 },
        tip: { turn: -0.2 },
        farFoot: { turn: -0.8, x: 40, y: -6 },
        nearFoot: { turn: -0.8, x: 26, y: -6 },
        arm: { turn: -0.2 },
        rag: { turn: 1.6 },
        farGlove: { x: 8, y: -12, turn: -0.3 },
        crown: { turn: -0.3, x: -4 },
      },
      steps: 5,
      ease: overshoot,
    },
    rest: { pose: { farGlove: { turn: 0.8 } } },
    // On its back side, with its hands on the floor.
    "rest dazed": {
      pose: {
        belly: HIDDEN,
        gulp1: HIDDEN,
        gulp2: HIDDEN,
        can: { wide: -0.1, tall: -0.14, turn: -0.2, x: -8, y: 8 },
        nose: { turn: 0.75 },
        nose2: { turn: 0.9 },
        nose3: { turn: 0.7 },
        tip: { turn: 0.3 },
        crown: { turn: 0.5, x: 14, y: 4 },
        arm: { turn: 1.9 },
        rag: { turn: -1.9 },
        farGlove: { turn: 1.3, y: 8 },
        farFoot: { turn: -1, x: 80, y: -12 },
        nearFoot: { turn: -1.15, x: 52, y: -12 },
      },
      steps: 6,
      ease: overshoot,
    },
  },
  fits: 0.94,
  glow: { color: "#c08a2a", floor: "#ffe27a" },
  splinters: [BUTTER, VIOLET, GLOVE, GOLD, "#fffbd0"],
})
