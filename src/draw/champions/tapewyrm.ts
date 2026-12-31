import { line, spot, ring } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { overshoot } from "../pose"
import { coronet, dress, GOLD } from "./dress"

const ROYAL = "#3a6af0"
const ROSE = "#f08ab8"
const STEEL = "#dfe8ff"

/** Tailor's shears, worn on the back like a pair of wings. */
const shears: Glass = [
  ...[-0.3, 0.36].map((way) => {
    const [a, b] = [Math.cos(way - 1.9), Math.sin(way - 1.9)]
    return {
      points: [
        -b * 9,
        a * 9,
        a * 46 - b * 7,
        b * 46 + a * 7,
        a * 74,
        b * 74,
        a * 44 + b * 5,
        b * 44 - a * 5,
        b * 8,
        -a * 8,
      ],
      colors: [STEEL],
      isSharp: true,
      light: 1.2,
      outer: 5,
      painted: {
        deep: "#4a5ab0",
        high: "#ffffff",
        round: 6,
        strokes: [
          line([a * 10, b * 10, a * 62, b * 62], 2.4, { strength: 0.6 }),
        ],
      },
    }
  }),
  {
    points: ring(0, 0, 8).slice(0, 24),
    colors: [GOLD],
    light: 1.3,
    outer: 4,
    painted: { deep: "#8a3a3c", high: "#fff2a8" },
  },
]

/** A moustache of measuring tape, waxed. */
const curls: Glass = [
  {
    points: limb([-10, 0, 12, 8, 30, 4, 38, -8, 30, -14], [6, 7, 6, 4, 3]),
    colors: ["#f6cc4a"],
    light: 1.3,
    outer: 4,
    painted: {
      deep: "#a85a3a",
      high: "#fffbc8",
      round: 6,
      strokes: [4, 14, 24].map((x) =>
        spot([x, 0, x + 3, 0, x + 3, 9, x, 9], "ink", { strength: 0.7 }),
      ),
    },
  },
]

/** The tape of a court, with more pins on it than there are courtiers. */
export const tapewyrm = dress("tapewyrm", {
  crown: "thimble",
  colors: {
    "#a83cc0": ROYAL,
    "#ffa8e0": "#b8d8ff",
    "#3a1270": "#1c1480",
    "#2aa890": ROSE,
    "#c0ffb8": "#fff0e0",
    "#124a78": "#8a2a80",
  },
  parts: {
    shears: {
      on: "body",
      at: [-18, -20],
      late: 0.3,
      isBehind: true,
      glass: shears,
    },
    thimble: {
      on: "head",
      at: [4, -28],
      late: 0.12,
      hops: 0.5,
      glass: coronet(46, 38, 4, "#7affd0"),
    },
    curls: { on: "head", at: [22, 6], late: 0.25, glass: curls },
  },
  poses: {
    strike: {
      pose: {
        rag: { wide: -1, tall: -1 },
        body: { x: 4, wide: 0.1, tall: -0.1 },
        head: { x: 6 },
        jaw: { turn: 0.36, y: 7 },
        shears: { turn: -0.5 },
        spool: { turn: 9 },
      },
      steps: 5,
    },
    "rest dazed": {
      pose: {
        rag: { wide: 0, tall: 0 },
        body: { turn: 0.25, tall: -0.12, wide: 0.05, y: 14 },
        head: { y: 8, turn: 0.15 },
        jaw: { turn: 0.3, y: 5 },
        thimble: { x: -10, turn: -0.5, y: 4 },
        shears: { turn: -0.4, y: 10 },
        curls: { turn: 0.5 },
        upperFoot: { turn: -0.4 },
        lowerFoot: { turn: 0.3, y: -6 },
      },
      steps: 7,
      ease: overshoot,
    },
  },
  fits: 0.85,
  glow: { color: "#3a5ad0", floor: "#8ab8ff" },
  splinters: [ROYAL, ROSE, "#f6cc4a", GOLD, STEEL],
})
