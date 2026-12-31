import { SWEEP_STEPS } from "@/src/sim/foes/circumspect"
import { alongLines, line, ring, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { NIGHT } from "./pieces"

const STEEL = "#b4c8ee"
const STEEL_HIGH = "#fdf8e4"
const STEEL_DEEP = "#3a3494"
const PLUM = "#8a3f9e"
const PLUM_HIGH = "#eaa4f0"
const PLUM_DEEP = "#30104e"
const PENCIL = "#f2ae3a"
const CORK = "#d49a6a"

const steel = { deep: STEEL_DEEP, high: STEEL_HIGH }
const plum = { deep: PLUM_DEEP, high: PLUM_HIGH }

/** From the hinge down. Each leg stands on its end when it is turned by this. */
const LEG = 158
const SPREAD = 0.28

/** The upper half of a leg, which both of them have. */
const shank: Shape = {
  points: [-10, -6, 10, -6, 13, 38, 9, 88, -9, 88, -13, 38],
  colors: [STEEL],
  light: 1.12,
  cut: alongLines([-20, 46, 20, 40]),
  painted: {
    ...steel,
    round: 10,
    grain: Math.PI / 2,
    hatch: 0.1,
    strokes: [
      line([3, 4, 5, 38, 3, 80], 3, { paint: "light", strength: 0.7 }),
      wash([-11, 6, 0, 12, 11, 6], 9, 0.5),
    ],
  },
}
const sleeve: Shape = {
  points: [-12, 82, 12, 82, 13, 98, -13, 98],
  colors: [PLUM],
  light: 1.2,
  outer: 4,
  painted: { ...plum, round: 7 },
}

/** It has put a cork on its needle, as somebody might get hurt. */
const needleLeg: Glass = [
  shank,
  {
    points: [-5, 96, 5, 96, 4, 142, -4, 142],
    colors: [STEEL],
    light: 1.2,
    outer: 4,
    painted: { ...steel, round: 5 },
  },
  sleeve,
  {
    points: [-12, 132, 12, 132, 14, 146, 11, LEG, -11, LEG, -14, 146],
    colors: [CORK],
    light: 1.15,
    painted: {
      deep: "#6a3450",
      high: "#ffe0a8",
      round: 8,
      strokes: [
        spot(ring(-4, 141, 2, 1.6).slice(0, 24), "ink"),
        spot(ring(5, 149, 2.2, 1.6).slice(0, 24), "ink"),
      ],
    },
  },
]

const pencilLeg: Glass = [
  shank,
  {
    // Its point has seen better days.
    points: [-9, 134, 9, 134, 4, LEG - 3, 0, LEG, -4, LEG - 3],
    colors: ["#ffe2b0", "#3a2a58"],
    light: 1.2,
    outer: 4.4,
    cut: (_, y) => (y < 150 ? 0 : 1),
    painted: { deep: "#8a4a50", high: "#fff6d0", round: 5 },
  },
  {
    points: [-10, 94, 10, 94, 10, 136, 4, 132, 0, 137, -5, 132, -10, 136],
    colors: [PENCIL],
    light: 1.2,
    painted: {
      deep: "#a04a30",
      high: "#fff0a0",
      round: 6,
      strokes: [line([3, 98, 3, 132], 2, { strength: 0.45 })],
    },
  },
  sleeve,
]

const HEAD = 37
const EYES = {
  at: [
    [-3, 2],
    [21, 2],
  ],
  size: 9.6,
  color: "#ffc23a",
  high: "#fff8c0",
} as const
const eyes = (look: Look, isRaging = false): Glass => [
  ...lamps(EYES, look, isRaging),
  // An eyeglass, for the one that measures.
  {
    points: [
      ...ring(21, 2, 16).slice(0, 24),
      37,
      2,
      ...ring(21, 2, 11.5, -11.5).slice(0, 24),
      32.5,
      2,
    ],
    colors: [PENCIL],
    light: 1.3,
    outer: 2.6,
    painted: { high: "#fff4b0", deep: "#a04a30" },
  },
]
const mouth = (points: number[]): Glass => [
  { points, colors: [NIGHT], light: 0.4, outer: 2.2, painted: {} },
]

/** Compasses that would rather not come too near. */
export const circumspect: FoeGlass = {
  scale: 0.6,
  parts: {
    farLeg: {
      at: [0, -LEG * Math.cos(SPREAD)],
      glass: needleLeg,
    },
    nearLeg: {
      at: [0, -LEG * Math.cos(SPREAD)],
      glass: pencilLeg,
    },
    // The bow that says how wide they are, and the screw on it.
    bow: {
      at: [0, -92],
      glass: [
        {
          points: [
            -31, 8, -20, -5, 0, -10, 20, -5, 31, 8, 27, 14, 16, 5, 0, 1, -16, 5,
            -27, 14,
          ],
          colors: [PLUM],
          light: 1.15,
          outer: 4.4,
          painted: { ...plum, round: 5 },
        },
        {
          points: ring(0, -4, 9).slice(0, 24),
          colors: [PENCIL],
          light: 1.25,
          outer: 3.6,
          painted: { high: "#fff4b0", deep: "#a04a30", round: 5 },
        },
      ],
    },
    head: {
      at: [0, -150],
      hops: 0.3,
      glass: [
        {
          // The knob by which others used to turn it.
          points: [-8, -30, -11, -52, -7, -58, 7, -58, 11, -52, 8, -30],
          colors: [STEEL],
          light: 1.1,
          painted: {
            ...steel,
            round: 7,
            strokes: [
              line([-4, -52, -4, -38], 2, { strength: 0.6 }),
              line([4, -52, 4, -38], 2, { strength: 0.6 }),
            ],
          },
        },
        {
          points: ring(0, 0, HEAD).slice(0, 24),
          colors: [PLUM],
          light: 1.12,
          painted: {
            ...plum,
            round: 22,
            hatch: 0.12,
            strokes: [
              wash([-30, 14, -10, 28, 16, 30], 12, 0.5),
              // The scratches of all its circles.
              line(ring(0, 0, 29).slice(8, 18), 2, { strength: 0.4 }),
            ],
          },
        },
      ],
    },
    mouth: {
      on: "head",
      looks: {
        idle: mouth([2, 20, 9, 18, 17, 20, 9, 22]),
        windup: mouth([5, 19, 9, 16, 13, 19, 9, 23]),
        strike: mouth([0, 22, 9, 15, 18, 22, 9, 26]),
        rest: mouth([1, 24, 9, 18, 17, 24, 9, 21]),
      },
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: eyes("sly"),
        windup: eyes("angry", true),
        strike: eyes("dazed", true),
        rest: eyes("dazed"),
      },
    },
  },
  poses: {
    idle: {
      pose: { farLeg: { turn: SPREAD }, nearLeg: { turn: -SPREAD } },
    },
    // Its legs go apart as far as the hero is off, and it looks along them.
    windup: {
      pose: {
        all: { y: 11 },
        farLeg: { turn: 0.44 },
        nearLeg: { turn: -0.44 },
        bow: { wide: 0.5, y: 8 },
        head: { turn: 0.16, x: 5, y: 3 },
      },
      steps: 26,
      ease: overshoot,
    },
    // All of it on one point, and the other in the air.
    strike: {
      pose: {
        all: { turn: 0.02 },
        farLeg: { turn: 0.04 },
        nearLeg: { turn: -0.44 },
        bow: { x: 14, turn: -0.24 },
        head: { turn: -0.12 },
      },
      steps: 5,
      ease: easeOut,
    },
    rest: {
      pose: {
        all: { y: 9 },
        farLeg: { turn: 0.4 },
        nearLeg: { turn: -0.42 },
        bow: { wide: 0.4, y: 6 },
        head: { turn: 0.3, y: 8, x: 6 },
      },
      steps: 10,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked }) {
    const isTurning = mood === "strike" && moodSteps <= SWEEP_STEPS
    const isGiddy = mood === "strike" && !isTurning
    const giddy = isGiddy ? Math.sin(moodSteps * 0.13) : 0
    // It walks as compasses are walked over a map: from point to point.
    const stride = mood === "idle" ? Math.sin(walked * 0.05) * 0.16 : 0
    const sway = mood === "idle" ? Math.sin(time * 0.045) * 0.08 : 0
    // Around on its point: seen from the side, it gets thin and wide again.
    const around = isTurning
      ? Math.cos((moodSteps / SWEEP_STEPS) * 4 * Math.PI)
      : 1
    return {
      all: { wide: around - 1, turn: giddy * 0.07 },
      farLeg: { turn: stride },
      nearLeg: {
        turn: isGiddy ? Math.sin(moodSteps * 0.17) * 0.1 : -stride,
      },
      head: { turn: sway - giddy * 0.34, x: giddy * 5 },
    }
  },
  glow: { color: "#8a6af0", floor: "#ffc06a" },
  splinters: [STEEL, PLUM, PENCIL, STEEL_HIGH],
}
