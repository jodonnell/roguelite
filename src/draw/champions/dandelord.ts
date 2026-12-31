import { line, ring, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { overshoot } from "../pose"
import { foeGlasses } from "../foes/index"
import { coronet, dress, GOLD } from "./dress"

const PLUM = "#7a3ac8"
const SILK = "#fff4d8"
const WICKER = "#d8964a"

/** A basket for the pips that he is about to sow. */
const basket: Glass = [
  {
    points: limb([-20, -2, -14, -24, 10, -24, 17, -2], [3, 3, 3, 3]),
    colors: [WICKER],
    outer: 4,
    painted: { deep: "#6a2444", high: "#ffdc90" },
  },
  {
    points: [-25, -4, 23, -4, 18, 19, -19, 19],
    colors: [WICKER],
    isSharp: true,
    light: 1.2,
    outer: 5,
    painted: {
      deep: "#6a2444",
      high: "#ffdc90",
      round: 8,
      strokes: [
        line([-22, 4, 20, 4], 2.6),
        line([-20, 12, 18, 12], 2.6),
        line([-10, -3, -8, 18], 2.6),
        line([6, -3, 5, 18], 2.6),
      ],
    },
  },
  ...[-13, 0, 12].map((x) => ({
    points: ring(x, -7, 7, 6).slice(0, 24),
    colors: ["#b05a3a"],
    light: 1.4,
    outer: 3,
    painted: { high: "#ffdc90" },
  })),
]

/** A ribbon across his chest, for the best lawn of the year. Every year. */
const order: Glass = [
  {
    points: [
      0, -9, 6, -4, 13, -5, 10, 2, 14, 8, 6, 8, 0, 15, -6, 8, -14, 8, -10, 2,
      -13, -5, -6, -4,
    ],
    colors: [GOLD],
    isSharp: true,
    light: 1.4,
    outer: 3.6,
    painted: {
      deep: "#8a3a3c",
      high: "#fff2a8",
      strokes: [spot(ring(0, 2, 4).slice(0, 24), PLUM)],
    },
  },
]

const kind = foeGlasses.dandelord
/** With each blow some of his hair is gone. */
const HAIR_LEFT = [0, -0.2, -0.42, -1]

/** His hair has gone gold with age, and stands up all the higher for it. */
export const dandelord = dress("dandelord", {
  crown: "crown",
  colors: {
    "#dfe8ff": SILK,
    "#fffdec": "#ffffff",
    "#7070d8": "#d87a4a",
    "#5a58c0": "#b05a5a",
    "#5ab83e": PLUM,
    "#e8ff8a": "#e8b8ff",
    "#0e4a52": "#2a1070",
    "#b05ad8": "#2ab8a0",
    "#4a1a8a": "#0e4a6a",
    "#f0b8ff": "#c0ffe0",
  },
  parts: {
    crown: {
      on: "head",
      at: [2, -44],
      late: 0.14,
      hops: 0.4,
      glass: coronet(50, 23, 4, "#7ae0ff"),
    },
    order: { on: "stem", at: [-9, 8], late: 0.2, glass: order },
    basket: { on: "farLeaf", at: [30, 16], late: 0.3, glass: basket },
  },
  poses: {
    // He takes a good handful.
    windup: {
      pose: {
        lastHair: { wide: -1, tall: -1 },
        head: { y: -5, turn: -0.12 },
        outerHair: { wide: 0.08, tall: 0.08 },
        nearLeaf: { turn: -1.1, x: 24, y: -8 },
        farLeaf: { turn: -0.3 },
      },
      steps: 26,
      ease: overshoot,
    },
    strike: {
      pose: {
        lastHair: { wide: -1, tall: -1 },
        head: { y: 3, turn: 0.1 },
        outerHair: { wide: 0, tall: 0 },
        innerHair: { wide: 0, tall: 0 },
        nearLeaf: { turn: 1, x: 6 },
        farLeaf: { turn: 0.2 },
      },
      steps: 6,
      ease: overshoot,
    },
    rest: {
      pose: {
        lastHair: { wide: -1, tall: -1 },
        outerHair: { wide: 0, tall: 0 },
        innerHair: { wide: 0, tall: 0 },
        nearLeaf: { turn: 0.2 },
        farLeaf: { turn: 0 },
      },
      steps: 10,
    },
    ...Object.fromEntries(
      ["rest bald", "rest dazed"].map((name) => [
        name,
        {
          pose: {
            lastHair: { wide: 0, tall: 0 },
            head: { y: 10, tall: -0.05 },
            crown: { y: 22, turn: 0.35, x: 6 },
            outerHair: { wide: 0, tall: 0 },
            innerHair: { wide: 0, tall: 0 },
            nearLeaf: { y: -30, turn: 1.05, x: -8 },
            farLeaf: { y: -8, turn: 0.6 },
          },
          steps: 9,
          ease: overshoot,
        },
      ]),
    ),
  },
  stirs(scene) {
    const { reign, dazedSteps } = scene.foe
    const plain = kind.stirs?.(scene) ?? {}
    // It is all back before he takes off again.
    const hair =
      dazedSteps > 0
        ? Math.max(-1, dazedSteps / -16)
        : HAIR_LEFT[reign?.beat ?? 0]
    const size = { wide: hair, tall: hair }
    return {
      ...plain,
      outerHair: { ...plain.outerHair, ...size },
      innerHair: { ...plain.innerHair, ...size },
    }
  },
  fits: 0.96,
  glow: { color: "#c8904a", floor: "#ffe0a0" },
  splinters: [SILK, PLUM, GOLD, "#ffffff", WICKER],
})
