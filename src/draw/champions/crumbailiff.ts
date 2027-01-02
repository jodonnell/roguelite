import { between, line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { overshoot } from "../pose"
import { coronet, dress, GOLD } from "./dress"

const PLUM = "#8a3a9a"
const CREAM = "#fff0c8"
const INK_BLUE = "#3a5ac8"

/** A cook's hat, risen like a loaf, in a crown that is as wide as it. */
const toque: Glass = [
  {
    points: [
      -30, -16, -42, -36, -36, -54, -20, -58, -8, -68, 10, -68, 22, -58, 38,
      -54, 44, -36, 32, -16,
    ],
    colors: [CREAM],
    light: 1.1,
    outer: 5,
    painted: {
      deep: "#9a68a8",
      high: "#ffffff",
      round: 18,
      strokes: [
        line([-20, -54, -14, -40, -16, -24], 3.4, { strength: 0.8 }),
        line([2, -62, 3, -42, 1, -24], 3.4, { strength: 0.8 }),
        line([25, -54, 20, -40, 20, -24], 3.4, { strength: 0.8 }),
        wash([-34, -28, 0, -24, 34, -28], 12, 0.6, "#9a68a8"),
      ],
    },
  },
  ...coronet(76, 40, 4, "#7ae0ff"),
]

/** What has been eaten on credit so far. It hangs down to the floor. */
const bill: Glass = [
  {
    points: [
      -15, 0, 14, -2, 16, 18, 13, 36, 15, 52, 9, 47, 3, 53, -3, 47, -9, 53, -15,
      47, -13, 24,
    ],
    colors: [CREAM],
    isSharp: true,
    light: 1.25,
    outer: 4,
    painted: {
      deep: "#b89ac8",
      high: "#ffffff",
      strokes: [
        ...between([-9, 8, 9, 7], [-8, 32, 8, 31], 4, (points) =>
          line(points, 2.6, { width: [2.6], paint: INK_BLUE, strength: 0.8 }),
        ),
        spot([-7, 37, 7, 36, 7, 42, -7, 43], "ink", { strength: 0.8 }),
      ],
    },
  },
]

/** The crust has gone dark at the top, and it wears a chain of its office. */
export const crumbailiff = dress("crumbailiff", {
  crown: "hat",
  colors: {},
  parts: {
    hat: { on: "lid", at: [58, -16], late: 0.3, hops: 0.6, glass: toque },
    bill: {
      on: "pie",
      at: [-34, -34],
      late: 0.5,
      hangs: true,
      glass: bill,
    },
  },
  poses: {
    // It has forgotten about the pin.
    "strike trick": {
      pose: {
        pie: { turn: 0.05, tall: 0.05 },
        hat: { turn: -0.12 },
        nearArm: { turn: 0.3 },
        nearHand: { turn: -0.9 },
        farArm: { turn: -0.4 },
        farHand: { turn: -0.6 },
        bill: { turn: 0.3 },
      },
      steps: 6,
      ease: overshoot,
    },
    // As flat as what it makes.
    "rest dazed": {
      pose: {
        pie: { tall: -0.46, wide: 0.12, turn: 0 },
        hat: { turn: 0.24, x: 8, y: 6 },
        nearArm: { turn: 2.2 },
        nearHand: { turn: 0.5 },
        farArm: { turn: 0.9 },
        farHand: { turn: -0.5 },
        nearWhisker: { turn: -0.3 },
        farWhisker: { turn: 0.5 },
        bill: { tall: -0.4 },
      },
      steps: 5,
      ease: overshoot,
    },
  },
  fits: 0.86,
  splinters: ["#e8a04a", PLUM, CREAM, GOLD, INK_BLUE],
})
