import { line, round, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const GOLD = "#ffc02e"
const GOLD_DEEP = "#9a3a3c"
const GOLD_HIGH = "#fff6b0"
const TONGUE = "#ff8a5a"
const NIGHT = "#2a1030"

const gold = { deep: GOLD_DEEP, high: GOLD_HIGH }

const EYES = {
  at: [
    [-10, -40],
    [14, -40],
  ],
  size: 10,
  color: "#fffbe0",
  high: "#ffffff",
  dark: NIGHT,
} as const

/** A wing like half a leaf, far too small to fly with. */
const wing = (way: 1 | -1): Glass => [
  {
    points: [0, 5, 7, -12, 25, -22, 23, -5, 12, 6].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: ["#fff0c8"],
    light: 1.2,
    outer: 5,
    painted: { deep: "#b06a8a", high: "#ffffff", round: 8 },
  },
]

/** A little bell with a mouth of its own. One of many. */
export const dingle: FoeGlass = {
  scale: 0.52,
  trick: ["clapper"],
  // So small a thing is flat after a blow.
  gives: 1.5,
  parts: {
    leftWing: { at: [-22, -52], isBehind: true, glass: wing(-1) },
    rightWing: { at: [22, -52], isBehind: true, glass: wing(1) },
    clapper: {
      at: [0, -24],
      late: 0.6,
      hangs: true,
      glass: [
        {
          points: round(0, 15, 11, 12),
          colors: [TONGUE],
          light: 1.1,
          outer: 5,
          painted: { deep: "#8a2450", high: "#ffe0a0", round: 9 },
        },
      ],
    },
    bell: {
      glass: [
        {
          points: [
            -8, -70, 0, -76, 8, -70, 20, -62, 25, -42, 28, -26, 38, -12, 20, -9,
            0, -8, -20, -9, -38, -12, -28, -26, -25, -42, -20, -62,
          ],
          colors: [GOLD],
          light: 1.15,
          outer: 7,
          painted: {
            ...gold,
            round: 20,
            strokes: [
              line([-29, -20, 0, -16, 29, -20], 4, { paint: "#a8502c" }),
              wash([-16, -58, -19, -38, -24, -20], 10, 0.35),
            ],
          },
        },
      ],
    },
    eyes: {
      on: "bell",
      blinks: true,
      looks: {
        idle: lamps(EYES, "wide"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "wide", true),
        rest: lamps(EYES, "dazed"),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // It makes itself narrow, and its wings stand straight up.
    windup: {
      pose: {
        bell: { wide: -0.1, tall: 0.08 },
        leftWing: { turn: 0.9 },
        rightWing: { turn: -0.9 },
      },
      steps: 20,
      ease: easeOut,
    },
    strike: {
      pose: {
        bell: { wide: -0.14, tall: 0.1 },
        leftWing: { turn: 1.2, y: -6 },
        rightWing: { turn: -1.2, y: -6 },
      },
      steps: 4,
    },
    // On its side, and still ringing.
    rest: {
      pose: {
        bell: { turn: 0.42, wide: 0.08, tall: -0.08 },
        clapper: { x: 6, y: -2 },
        leftWing: { turn: -0.8, y: 20, x: -2 },
        rightWing: { turn: 0.8, y: 26, x: 2 },
      },
      steps: 7,
      ease: overshoot,
    },
  },
  stirs({ foe: { mood, moodSteps }, time }) {
    if (mood === "rest") {
      const rung = Math.exp(-moodSteps / 24)
      // Before it gets up, it rocks.
      const wakes = moodSteps > 70 ? Math.sin(time * 0.5) * 0.12 : 0
      return {
        all: { turn: 0 },
        leftWing: { turn: 0 },
        rightWing: { turn: 0 },
        bell: { turn: Math.sin(moodSteps * 0.9) * rung * 0.3 + wakes },
      }
    }
    const isShaking = mood === "windup"
    const flap = Math.sin(time * 1.1) * 0.55
    return {
      bell: { turn: 0 },
      all: {
        turn: isShaking
          ? Math.sin(moodSteps * 1.1) * 0.16
          : Math.sin(time * 0.24) * 0.22,
      },
      leftWing: { turn: isShaking ? 0 : flap },
      rightWing: { turn: isShaking ? 0 : -flap },
    }
  },
  glow: { color: "#b07a2a", floor: "#ffd060" },
  splinters: [GOLD, GOLD_HIGH, TONGUE, "#fff0c8"],
}
