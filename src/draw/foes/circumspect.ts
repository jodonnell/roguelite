import { SWEEP_STEPS } from "@/src/sim/foes/circumspect"
import { alongLines, line, ring, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { NIGHT } from "./pieces"

const STEEL = "#b4c8ee"
const STEEL_HIGH = "#fdf8e4"
const STEEL_DEEP = "#3a3494"
const ENAMEL = "#b458d0"
const ENAMEL_HIGH = "#fcc8ff"
const ENAMEL_DEEP = "#5a2290"
const BRASS = "#d8943a"
const PENCIL = "#f2ae3a"
const CORK = "#d49a6a"

const steel = { deep: STEEL_DEEP, high: STEEL_HIGH }
const enamel = { deep: ENAMEL_DEEP, high: ENAMEL_HIGH }
const brass = { deep: "#a04848", high: "#fff6b8" }

/** From the hinge down. Each leg stands on its end when it is turned by this. */
const LEG = 158
const SPREAD = 0.28
/** How far its legs are apart before it turns. */
const WIDE = 0.52

/** The upper half of a leg, which both of them have. */
const shank: Shape = {
  points: [-12, -6, 12, -6, 16, 34, 11, 88, -11, 88, -16, 34],
  colors: [STEEL],
  light: 1.14,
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
  points: [-14, 80, 14, 80, 15, 98, -15, 98],
  colors: [ENAMEL],
  light: 1.2,
  outer: 4.6,
  painted: {
    ...enamel,
    round: 8,
    strokes: [line([-13, 89, 0, 91, 13, 89], 2.4, { width: [2.4] })],
  },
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
        spot(round(-4, 141, 2, 1.6), "ink"),
        spot(round(5, 149, 2.2, 1.6), "ink"),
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

const range = (count: number) => Array.from({ length: count }, (_, i) => i)
const HEAD = 39
const EYES = {
  at: [
    [-8, 0],
    [20, 0],
  ],
  size: 11.5,
  color: "#ffc23a",
  high: "#fff8c0",
} as const
const eyes = (look: Look, isRaging = false): Glass => [
  ...lamps(EYES, look, isRaging),
  // An eyeglass, for the one that measures.
  {
    points: [...round(20, 0, 19), 39, 0, ...round(20, 0, 14, -14), 34, 0],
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
          colors: [ENAMEL],
          light: 1.2,
          outer: 4.4,
          painted: { ...enamel, round: 5 },
        },
        {
          points: round(0, -4, 9),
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
      nods: 0.25,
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
          points: round(0, 0, HEAD),
          colors: [ENAMEL],
          light: 1.3,
          painted: {
            ...enamel,
            round: 20,
            hatch: 0.12,
            strokes: [wash([-30, 14, -10, 28, 16, 30], 12, 0.5)],
          },
        },
        {
          // All the degrees that there are, worn like a cap. It knows each of them.
          points: [
            ...ring(0, 0, HEAD + 2, HEAD + 2, Math.PI * 1.03, Math.PI * 1.97),
            ...ring(0, 4, HEAD - 9, HEAD - 13, Math.PI * 1.97, Math.PI * 1.03),
          ],
          colors: [BRASS],
          light: 1.2,
          outer: 4.6,
          painted: {
            ...brass,
            round: 7,
            strokes: range(9).map((i) => {
              const way = Math.PI * (1.1 + i * 0.1)
              const [u, v] = [Math.cos(way), Math.sin(way)]
              const long = i % 4 ? 32 : 28
              return line([u * 38, v * 38, u * long, v * long], 2.4, {
                width: [2.4],
                strength: 0.8,
              })
            }),
          },
        },
      ],
    },
    mouth: {
      on: "head",
      looks: {
        idle: mouth([-1, 23, 6, 21, 14, 23, 6, 25]),
        windup: mouth([2, 22, 6, 19, 10, 22, 6, 26]),
        strike: mouth([-3, 25, 6, 18, 15, 25, 6, 29]),
        rest: mouth([-2, 27, 6, 21, 14, 27, 6, 24]),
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
        all: { y: LEG * (Math.cos(SPREAD) - Math.cos(WIDE)) },
        farLeg: { turn: WIDE },
        nearLeg: { turn: -WIDE },
        bow: { wide: 0.85, y: 6 },
        head: { turn: 0.3, x: 11, y: 7 },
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
    const isCalm = mood === "idle"
    const stride = isCalm ? Math.sin(walked * 0.05) * 0.18 : 0
    const sway = isCalm ? Math.sin(time * 0.045) * 0.13 : 0
    /** While it thinks, its pencil taps on the floor, twice. */
    const taps = isCalm
      ? Math.max(0, Math.sin(time * 0.3)) * Math.max(0, Math.sin(time * 0.05))
      : 0
    const leans = isCalm ? Math.sin(time * 0.04) * 0.035 : 0
    // Around on its point: seen from the side, it gets thin and wide again.
    const around = isTurning
      ? Math.cos((moodSteps / SWEEP_STEPS) * 4 * Math.PI)
      : 1
    return {
      all: { wide: around - 1, turn: giddy * 0.07 + leans + stride * 0.15 },
      farLeg: { turn: stride - leans },
      nearLeg: {
        turn: isGiddy
          ? Math.sin(moodSteps * 0.17) * 0.1
          : -stride - taps * 0.14 - leans,
      },
      head: {
        turn: sway - giddy * 0.34,
        x: giddy * 5 + sway * 14,
        y: -Math.abs(stride) * 20 + taps * 4,
      },
    }
  },
  glow: { color: "#8a6af0", floor: "#ffc06a" },
  splinters: [STEEL, ENAMEL, PENCIL, STEEL_HIGH],
}
