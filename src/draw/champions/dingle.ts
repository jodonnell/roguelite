import { between, line, round } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { carillon, dingleEyes } from "./carillon"
import { dress, GOLD } from "./dress"

const VIOLET = "#7c3cc8"
const DEEP = "#2a1070"
const HIGH = "#ffb4f0"
const BRONZE = "#e8a42c"
const BRONZE_DEEP = "#8a3040"
const BRONZE_HIGH = "#fff0a0"

const bronze = { deep: BRONZE_DEEP, high: BRONZE_HIGH }

/** A small bell with its clapper, that hangs from 0, 0. */
const chime = (r: number): Glass => [
  {
    points: round(0, r * 1.75, r * 0.34),
    colors: [BRONZE],
    light: 1.4,
    outer: 3,
    painted: bronze,
  },
  {
    points: [
      -r * 0.42,
      0,
      r * 0.42,
      0,
      r * 0.7,
      r * 0.9,
      r,
      r * 1.5,
      0,
      r * 1.62,
      -r,
      r * 1.5,
      -r * 0.7,
      r * 0.9,
    ],
    colors: ["#38c0b0"],
    light: 1.25,
    outer: 4.5,
    painted: {
      deep: "#1c3a96",
      high: "#d0ffe0",
      strokes: [line([-r, r * 1.2, 0, r * 1.32, r, r * 1.2], 3)],
    },
  },
]

/** A whole bell tower in one bell. Small ones ring along in its crown. */
export const dingle = dress("dingle", {
  from: carillon,
  crown: "cap",
  colors: {
    "#28a8ae": VIOLET,
    "#1c3a96": DEEP,
    "#c4ffd8": HIGH,
    "#1a3a8a": "#3a0c50",
    "#48cabe": BRONZE,
    "#2a5ab8": BRONZE_DEEP,
    "#ccffe0": BRONZE_HIGH,
    "#a878f0": BRONZE,
    "#321470": BRONZE_DEEP,
    "#f4d8ff": BRONZE_HIGH,
    "#4a1f9a": "#6a2434",
  },
  parts: {
    cap: {
      on: "bell",
      at: [0, 10],
      late: 0.08,
      glass: [
        {
          // The yoke that they hang from, as wide as a pair of scales.
          points: [
            -50, -30, -44, -42, -22, -40, -9, -48, 0, -64, 9, -48, 22, -40, 44,
            -42, 50, -30, 36, -29, 16, -26, 12, 4, -12, 4, -16, -26, -36, -29,
          ],
          colors: [BRONZE],
          light: 1.2,
          outer: 6,
          painted: {
            ...bronze,
            round: 9,
            strokes: between(
              [-10, -20, 0, -17, 10, -20],
              [-11, -4, 0, -1, 11, -4],
              3,
              (points) => line(points, 2.6, { strength: 0.7 }),
            ),
          },
        },
        {
          points: round(0, -43, 7.5),
          colors: ["#38e0c0"],
          light: 1.6,
          outer: 3,
          painted: { deep: "#1c6ab0", high: "#e0fff0" },
        },
      ],
    },
    bobble: { on: "cap" },
    // A lady does her lashes.
    eyes: {
      on: "bell",
      blinks: true,
      looks: {
        idle: dingleEyes("calm", undefined, true),
        windup: dingleEyes("angry", "#e81c10"),
        "windup trick": dingleEyes("shut"),
        strike: dingleEyes("wide", "#e81c10"),
        rest: dingleEyes("dazed", undefined, true),
      },
    },
    chimeLeft: {
      on: "cap",
      at: [-35, -32],
      late: 0.5,
      hangs: true,
      glass: chime(18),
    },
    chimeRight: {
      on: "cap",
      at: [35, -32],
      late: 0.65,
      hangs: true,
      glass: chime(18),
    },
  },
  poses: {
    // It swells with what it is about to sing.
    "windup trick": {
      pose: { bell: { tall: 0.06, wide: 0, y: 0 }, cap: { y: -5 } },
      steps: 30,
    },
    "strike trick": {
      pose: {
        bell: { tall: -0.14, wide: 0.12, y: 8 },
        cap: { y: 4 },
        leftRing: { wide: 0.5, tall: 0.4, y: -12 },
        rightRing: { wide: 0.5, tall: 0.4, y: -12 },
      },
      steps: 4,
    },
  },
  fits: 0.87,
  glow: { color: "#8a4ac0", floor: "#ffb04a" },
  splinters: [VIOLET, HIGH, BRONZE, GOLD, "#38c0b0"],
})
