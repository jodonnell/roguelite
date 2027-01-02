import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  wash,
} from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { mouthAt } from "./pieces"

const CRUST = "#ea9c36"
const CRUST_LIGHT = "#ffe08a"
const CRUST_DEEP = "#8e3420"
const BAIZE = "#1f9a86"
const BAIZE_LIGHT = "#7af0c0"
const BAIZE_DEEP = "#123a6a"
const GOLD = "#f0b83a"
const WOOD = "#b86a3a"
const WHISKERS = "#6a2c30"

const foot: Glass = [
  {
    points: [-13, 0, -13, -20, 8, -20, 11, -10, 22, -6, 22, 1],
    colors: ["#6a3048"],
    painted: { high: "#d08a7a", deep: "#2a1040" },
  },
]

const pinAcross: Glass = [
  {
    points: [-60, -5, 60, -5, 60, 5, -60, 5],
    colors: ["#7a3a3a"],
    outer: 4.5,
    painted: { high: "#d08a5a" },
  },
  {
    points: [-42, -13, 42, -13, 45, 0, 42, 13, -42, 13, -45, 0],
    colors: [WOOD],
    light: 1.08,
    painted: {
      high: "#ffd89a",
      deep: "#5a2040",
      grain: 0,
      strokes: between(
        [-38, -7, 0, -9, 38, -6],
        [-38, 8, 0, 6, 38, 9],
        4,
        (points) => line(points, 1.8, { strength: 0.45 }),
      ),
    },
  },
]

const EYES = {
  at: [
    [3, -47],
    [33, -47],
  ],
  size: 10.5,
  color: "#ffc23a",
  high: "#fff8c0",
} as const

const mouth = mouthAt(20, -13)

const sleeve = (points: readonly number[]): Glass => [
  {
    points: limb(points, [9, 8, 9]),
    colors: [CRUST],
    outer: 5,
    painted: { high: CRUST_LIGHT, deep: CRUST_DEEP, round: 8 },
  },
]

/** A pork pie in the hat of an office that nobody gave it. */
export const crumbailiff: FoeGlass = {
  scale: 0.82,
  parts: {
    farFoot: { at: [-26, 0], glass: foot },
    nearFoot: { at: [14, 0], glass: foot },
    farArm: { at: [44, -56], glass: sleeve([-8, 0, 10, 8, 24, 6]) },
    pie: {
      at: [0, -12],
      hops: 0.3,
      glass: [
        {
          points: [
            -54, -74, -66, -44, -58, -12, -36, 4, 0, 8, 36, 4, 58, -12, 66, -44,
            54, -74,
          ],
          colors: [CRUST],
          light: 1.04,
          painted: {
            deep: CRUST_DEEP,
            high: CRUST_LIGHT,
            round: 40,
            hatch: 0.12,
            strokes: [
              // The lid throws its shadow on the wall.
              wash([-52, -62, 0, -58, 52, -62], 16, 0.55, "#5a1a3a"),
              // It was pressed by hand, and has browned most where it bulges.
              ...between(
                [-42, -58, -40, -28, -30, 0],
                [48, -58, 45, -28, 34, 0],
                7,
                (points) => line(points, 2, { strength: 0.3 }),
              ),
              wash([-34, -4, 0, 2, 32, -4], 9, 0.4, "#a03a2a"),
            ],
          },
        },
        {
          // The lid sticks out over the wall, and is pinched all the way round.
          points: [
            -68, -76, -58, -90, -30, -93, 0, -94, 30, -93, 58, -90, 68, -76, 58,
            -65, 42, -69, 27, -63, 13, -68, 0, -63, -13, -68, -27, -63, -42,
            -69, -58, -65,
          ],
          colors: [CRUST],
          light: 1.14,
          painted: {
            deep: "#a04a2c",
            high: "#fff0b0",
            round: 13,
            strokes: along([-58, -80, 0, -84, 58, -80], 9, (x, y) =>
              line([x - 2, y - 7, x + 1, y + 2, x - 1, y + 12], 3, {
                strength: 0.6,
              }),
            ),
          },
        },
      ],
    },
    eyes: {
      on: "pie",
      blinks: true,
      looks: {
        idle: lamps(EYES, "calm"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "angry", true),
        rest: lamps(EYES, "tired"),
        "rest lost": lamps(EYES, "wide"),
      },
    },
    mouth: {
      on: "pie",
      looks: {
        idle: mouth(5, 3),
        windup: mouth(9, 6),
        strike: mouth(12, 10),
        rest: mouth(7, 8),
        "rest lost": mouth(13, 14),
      },
    },
    // It is worth more to it than the hat.
    moustache: {
      on: "pie",
      at: [20, -28],
      late: 0.3,
      points: 1.6,
      glass: [
        {
          points: [
            0, -6, 14, -10, 28, -2, 40, -10, 38, 8, 22, 13, 5, 6, 0, 3, -5, 6,
            -18, 13, -32, 8, -35, -9, -24, -2, -12, -10,
          ],
          colors: [WHISKERS],
          outer: 3.6,
          painted: {
            high: "#e08a5a",
            deep: "#2a0c34",
            round: 7,
            strokes: [
              ...between(
                [4, -2, 18, -5, 36, -4],
                [4, 3, 20, 9, 36, 3],
                3,
                (points) => line(points, 1.8, { strength: 0.6 }),
              ),
              ...between(
                [-4, -2, -14, -5, -31, -4],
                [-4, 3, -16, 9, -31, 3],
                3,
                (points) => line(points, 1.8, { strength: 0.6 }),
              ),
            ],
          },
        },
      ],
    },
    hat: {
      on: "pie",
      at: [2, -84],
      late: 0.3,
      hops: 0.5,
      glass: [
        {
          points: [
            -48, 4, -66, -20, -34, -20, -20, -44, 18, -46, 32, -22, 64, -24, 48,
            4, 0, 9,
          ],
          colors: [BAIZE],
          light: 1.06,
          cut: alongLines([-66, -17, -30, -14, 32, -16, 66, -20]),
          painted: {
            deep: BAIZE_DEEP,
            high: BAIZE_LIGHT,
            round: 15,
            strokes: [
              wash([-30, -18, 0, -15, 30, -19], 8, 0.5),
              ...between(
                [-16, -40, -24, -24],
                [16, -42, 24, -24],
                4,
                (points) => line(points, 1.8, { strength: 0.4 }),
              ),
            ],
          },
        },
        {
          points: round(4, -13, 13),
          colors: [GOLD],
          light: 1.35,
          outer: 3.6,
          painted: {
            high: "#fff4b0",
            deep: "#a0501a",
            strokes: [
              // The crumb itself is its coat of arms.
              spot([-1, -15, 4, -19, 10, -14, 8, -8, 1, -7], "ink", {
                strength: 0.75,
              }),
            ],
          },
        },
      ],
    },
    // Its pin lies across its shoulder, and is gone while it rolls.
    pin: { on: "pie", at: [34, -34], glass: pinAcross },
    nearArm: {
      on: "pie",
      at: [-30, -40],
      late: 0.12,
      points: 0.6,
      glass: sleeve([-4, -4, 10, 14, 30, 16]),
    },
  },
  poses: {
    idle: {
      // Upright beside it, as a guard has a pike.
      pose: {
        pin: { turn: -1.42, x: -72, y: -20 },
        nearArm: { turn: 0.5, x: -8 },
      },
    },
    // It bends down with the pin behind it, like somebody at a skittle alley.
    windup: {
      pose: {
        pie: { turn: -0.27, x: -4, tall: -0.13, wide: 0.09 },
        hat: { turn: 0.2, y: 5 },
        pin: { x: -43, y: 16, turn: 0.3 },
        nearArm: { turn: 1.1, x: -6 },
        farArm: { x: -30, y: 10 },
        farFoot: { x: -8 },
        nearFoot: { x: 14, turn: -0.25 },
      },
      steps: 38,
      ease: creep,
    },
    strike: {
      pose: {
        pie: { turn: 0.16, x: 4 },
        hat: { turn: -0.12 },
        pin: { wide: -1, tall: -1 },
        nearArm: { turn: -0.9 },
        farArm: { turn: 0.3 },
      },
      steps: 6,
      ease: overshoot,
    },
    rest: {
      pose: {
        pie: { turn: 0.06, tall: -0.12, wide: 0.08 },
        hat: { turn: 0.16, y: 4 },
        pin: { x: -14, y: 30, turn: 0.04 },
        nearArm: { turn: 0.4 },
      },
      steps: 10,
      ease: easeOut,
    },
    // Both arms in the air, and off it runs.
    "rest lost": {
      pose: {
        pie: { turn: 0.16, tall: 0.06 },
        hat: { y: -10, turn: -0.2 },
        pin: { wide: -1, tall: -1 },
        nearArm: { turn: -2.1, x: -8 },
        farArm: { turn: -1.6 },
        moustache: { y: -4 },
      },
      steps: 5,
    },
  },
  stirs({ foe: { mood, attack, moodSteps }, time, walked }) {
    const isLost = attack === "lost"
    const step = Math.sin(walked / (isLost ? 12 : 13))
    const sway = Math.sin(time * 0.06)
    const isCalm = mood === "idle"
    /** It huffs into its moustache. */
    const huff = Math.max(0, Math.sin(time * 0.037)) ** 6
    const wail = isLost ? Math.sin(moodSteps * 0.5) : 0
    return {
      all: { y: isLost ? -Math.abs(step) * 7 : 0 },
      farFoot: { turn: step * 0.5 },
      nearFoot: { turn: -step * 0.5 },
      pie: {
        turn: (isCalm ? sway * 0.05 + step * 0.04 : 0) + wail * 0.07,
        tall: isCalm ? Math.sin(time * 0.085) * 0.03 : 0,
        y: isCalm ? -Math.abs(step) * 3 : 0,
      },
      hat: { y: isCalm ? -Math.sin(time * 0.085 - 0.6) * 2 : 0 },
      // It taps with the pin, as one does who waits for somebody to try.
      pin: { turn: isCalm ? Math.max(0, Math.sin(time * 0.12)) * 0.12 : 0 },
      nearArm: { turn: wail * 0.4 },
      farArm: { turn: -wail * 0.4 },
      moustache: {
        turn: isCalm ? sway * 0.08 + huff * Math.sin(time * 0.5) * 0.12 : 0,
      },
    }
  },
  glow: { color: "#c8801e", floor: "#ffb84a" },
  splinters: [CRUST, CRUST_LIGHT, BAIZE, GOLD, WHISKERS],
}
