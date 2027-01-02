import { line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { coronet, dress, gem, gilded, GOLD } from "./dress"

const PLUM = "#8a3ed8"
const PLUM_LIGHT = "#ecb4ff"
const CREAM = "#ffe9b8"
const TEAL = "#2fb0b4"

/** A striped stocking with nobody in it, from its foot up. */
const stocking: Glass = Array.from({ length: 5 }, (_, i) => {
  const [low, high] = [-i * 12, -(i + 1) * 12]
  const wide = (y: number) => 31 - y * 0.05
  return {
    points: [
      -wide(low),
      low,
      wide(low),
      low,
      wide(high) + 1,
      high,
      -wide(high) - 1,
      high,
    ],
    colors: [i % 2 ? CREAM : TEAL],
    isSharp: true,
    light: 1.2,
    outer: 4.5,
    painted: {
      deep: i % 2 ? "#a0567c" : "#123a78",
      high: i % 2 ? "#ffffff" : "#b0fff0",
      round: 16,
      strokes: [
        line([-24, low - 5, 0, low - 2, 24, low - 5], 2.2, { strength: 0.5 }),
        wash([24, low - 8, 26, high + 4], 9, 0.5),
      ],
    },
  }
})

const buckle: Glass = [
  {
    points: [-15, -13, 15, -13, 17, 13, -17, 13],
    colors: [GOLD],
    isSharp: true,
    light: 1.3,
    outer: 4,
    painted: gilded(),
  },
  gem(0, 0, 7, "#7ae0ff"),
]

/** The best boots of a giant, with a crown for a garter on each. */
export const lonesole = dress("lonesole", {
  crown: "crown",
  colors: {
    "#3f9a4e": PLUM,
    "#c4ec62": PLUM_LIGHT,
    "#0e3a4c": "#2a1270",
    "#d98a34": "#f4b440",
    "#ffdf86": "#fff4b8",
    "#6a2440": "#8a3a3c",
    "#c0608e": TEAL,
    "#5a1c5e": "#123a78",
    "#ffb4b0": "#b0fff0",
  },
  parts: {
    stocking: {
      on: "shaft",
      at: [0, -80],
      late: 0.12,
      isBehind: true,
      glass: stocking,
    },
    crown: {
      on: "shaft",
      at: [0, -80],
      late: 0.08,
      hops: 0.3,
      glass: coronet(92, 40, 4, "#ff9ad8"),
    },
    buckle: { on: "shaft", at: [18, -46], glass: buckle },
  },
  poses: {
    // It hangs over its place with its mouth open, and shuts it as it comes down.
    "windup trick": {
      pose: {
        all: {},
        boot: { turn: -0.12, x: 16 },
        foot: { turn: -0.3 },
        sole: { turn: 0.1 },
        gullet: { tall: -0.3 },
        shaft: { turn: 0.42, tall: -0.12 },
        cuff: {},
        lidBack: { turn: 0.35, y: 2 },
        lidFront: { turn: 0.25, y: 2 },
      },
    },
    // Up it goes, with its toe hanging.
    "idle lifted": {
      pose: {
        boot: { turn: 0.1, tall: 0.03, wide: -0.03 },
        sole: { turn: 0.06 },
      },
      steps: 10,
    },
    "idle dropped": {
      pose: { boot: { turn: 0.5, tall: 0.05 }, crown: { turn: -0.4, y: -14 } },
      steps: 6,
    },
    "rest dazed": {
      pose: {
        boot: { turn: -0.12, tall: -0.18, wide: 0.1 },
        crown: { turn: 0.4, x: 12, y: 6 },
        stocking: { turn: 0.5, tall: -0.3 },
        eyes: { y: 10 },
      },
      steps: 10,
    },
  },
  stirs({ foe: { mood, attack, moodSteps }, time }) {
    const isUp = attack === "lifted"
    const pant = mood === "rest" ? Math.sin(moodSteps * 0.2) : 0
    const isComing = attack === "trick" && (mood === "strike" || moodSteps > 30)
    return {
      // What comes down is bright.
      blaze: isComing && !isUp ? { wide: 1, tall: 1 } : {},
      // The one that stands taps, as it can't wait.
      sole: { turn: isUp ? 0 : Math.max(0, Math.sin(time * 0.24)) * 0.06 },
      boot: { turn: isUp ? Math.sin(moodSteps * 0.3) * 0.05 : 0 },
      tongue: { wide: mood === "rest" ? pant * 0.08 : 0 },
    }
  },
  fits: 0.92,
  glow: { color: "#6a3ab8", floor: "#ffd06a" },
  splinters: [PLUM, PLUM_LIGHT, CREAM, TEAL, GOLD],
})
