import {
  along,
  alongLines,
  between,
  line,
  ring,
  spot,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { NO_LEAD } from "./pieces"

const MOON = "#28a8ae"
const MOON_DEEP = "#1c3a96"
const MOON_HIGH = "#c4ffd8"
const LIP = "#48cabe"
const LIP_DEEP = "#2a5ab8"
const LIP_HIGH = "#ccffe0"
const NIGHTCAP = "#7a48d0"
const NIGHTCAP_DEEP = "#321470"
const NIGHTCAP_HIGH = "#e0a0ff"
const GOLD = "#f0b030"
const GOLD_DEEP = "#a04a34"
const GOLD_HIGH = "#fff2a0"
const HOLLOW = "#141048"

/** Two lamps in the dark of a bell, where a clapper should be. */
export const dingleEyes = (
  look: Look,
  pupil?: string,
  hasLash = false,
): Glass =>
  (
    [
      [-9, 1],
      [23, -1],
    ] as const
  ).flatMap(([x, inward]) =>
    lampEye(
      {
        x,
        y: 46,
        size: 10.5,
        color: "#ffd84a",
        high: "#fffbd0",
        inward,
        dark: HOLLOW,
        pupil,
        hasLash,
      },
      look,
    ),
  )

const mouth = (a: number, b: number): Glass => [
  {
    points: ring(9, 70, a, b).slice(0, 24),
    colors: [HOLLOW],
    light: 0.5,
    outer: 2.2,
    painted: {
      // It is as warm inside as its eyes are.
      strokes: [wash([9, 70 + b * 0.6, 10, 70 + b * 0.6], a, 0.8, "#ff9a4a")],
    },
  },
]

/** Rings of sound, on this side of it. */
const ringing = (way: 1 | -1, color: string): Glass =>
  [0, 22].map((far) => ({
    points: [
      way * (64 + far),
      10 - far * 0.6,
      way * (80 + far * 1.2),
      44,
      way * (66 + far),
      82 + far * 0.6,
      way * (72 + far),
      44,
    ],
    colors: [color],
    light: 1.7,
    outer: NO_LEAD,
  }))

/** A corner of its sheet that it uses as a hand, from 0, 0 down. */
const hand: Glass = [
  {
    points: [
      -9, -5, 8, -6, 14, 10, 19, 25, 12, 24, 8, 33, 1, 26, -6, 31, -9, 22, -16,
      22, -13, 8,
    ],
    colors: [MOON],
    light: 1.2,
    outer: 5,
    painted: {
      deep: MOON_DEEP,
      high: MOON_HIGH,
      round: 9,
      strokes: [
        line([-1, 2, -2, 12, 1, 22], 2.6, { paint: "#1a3a8a", strength: 0.6 }),
      ],
    },
  },
]

/** What trails after it, as it is a ghost for all that. */
const tail = (long: number): Glass => [
  {
    points: [
      -4,
      -13,
      long * 0.35,
      -13,
      long * 0.7,
      -8,
      long,
      -1,
      long * 0.72,
      7,
      long * 0.35,
      11,
      -4,
      13,
    ],
    colors: [MOON],
    light: 1.02,
    outer: 5,
    painted: {
      deep: MOON_DEEP,
      high: MOON_HIGH,
      round: 9,
      grain: 0,
      strokes: [
        line([2, 0, long * 0.4, 1, long * 0.8, 0], 2.6, {
          paint: "#1a3a8a",
          strength: 0.6,
        }),
      ],
    },
  },
]

const HIDDEN = { wide: -1, tall: -1 }
const SILENT = { leftRing: HIDDEN, rightRing: HIDDEN }

/** The ghost of a small bell, that keeps others from harm. */
export const dingle: FoeGlass = {
  scale: 0.5,
  trick: ["clapper"],
  parts: {
    // It hangs from up here, and swings to and fro.
    bell: { at: [0, -110], late: 0.1, points: Math.PI / 2 },
    leftTail: {
      on: "bell",
      at: [-32, 72],
      late: 0.75,
      bends: [1.75, 2.0, 2.3],
      glass: tail(26),
    },
    rightTail: {
      on: "bell",
      at: [30, 72],
      late: 0.75,
      bends: [1.5, 1.8, 2.1],
      glass: tail(26),
    },
    clapper: {
      on: "bell",
      at: [0, 44],
      late: 0.55,
      hangs: true,
      glass: [
        {
          points: [-4, 0, 4, 0, 5, 40, -5, 40],
          colors: [GOLD],
          isSharp: true,
          outer: 4,
          painted: { deep: GOLD_DEEP, high: GOLD_HIGH },
        },
        {
          points: ring(0, 48, 15, 15).slice(0, 24),
          colors: [GOLD],
          light: 1.15,
          outer: 6,
          painted: { deep: GOLD_DEEP, high: GOLD_HIGH },
        },
      ],
    },
    dome: {
      on: "bell",
      glass: [
        {
          points: [
            -26, 12, 0, 3, 26, 12, 38, 32, 41, 54, 47, 74, 60, 92, 0, 98, -60,
            92, -47, 74, -41, 54, -38, 32,
          ],
          colors: [MOON],
          light: 1.12,
          cut: alongLines([-18, 0, -27, 34, -30, 62, -44, 104]),
          inner: 3,
          outer: 6,
          painted: {
            deep: MOON_DEEP,
            high: MOON_HIGH,
            round: 44,
            hatch: 0.16,
            strokes: [
              // The moon shines through it from behind.
              wash([12, 30, 16, 58, 22, 80], 26, 0.16, "light"),
              wash([-40, 90, 0, 90, 44, 90], 16, 0.4),
              // The cap throws its shadow on it.
              wash([-34, 22, 0, 17, 34, 22], 12, 0.5),
              // It runs out into folds, as a sheet does.
              ...between(
                [-34, 66, -40, 80, -52, 96],
                [38, 68, 44, 80, 54, 96],
                6,
                (points) =>
                  line(points, 3, { paint: "#1a3a8a", strength: 0.6 }),
              ),
            ],
          },
        },
      ],
    },
    hem: {
      on: "bell",
      at: [0, 92],
      late: 0.2,
      points: Math.PI / 2,
      glass: [
        {
          points: [
            -60, -11, -30, -6, 0, -5, 30, -6, 60, -11, 67, 0, 58, 8, 0, 13, -58,
            8, -67, 0,
          ],
          colors: [LIP],
          light: 1.2,
          outer: 6,
          painted: {
            deep: LIP_DEEP,
            high: LIP_HIGH,
            round: 9,
            strokes: along([-62, -3, 0, 4, 62, -3], 11, (x, y) =>
              spot(ring(x, y, 2.6, 3.4).slice(0, 24), "#1a3a8a"),
            ),
          },
        },
      ],
    },
    leftHand: {
      on: "bell",
      at: [-41, 52],
      late: 0.5,
      points: Math.PI / 2,
      glass: hand,
    },
    rightHand: {
      on: "bell",
      at: [43, 52],
      late: 0.5,
      points: Math.PI / 2,
      glass: hand,
    },
    eyes: {
      on: "bell",
      blinks: true,
      looks: {
        idle: dingleEyes("sly"),
        windup: dingleEyes("shut"),
        strike: dingleEyes("wide", "#e81c10"),
        rest: dingleEyes("tired"),
        "windup drop": dingleEyes("angry", "#e81c10"),
        "rest drop": dingleEyes("dazed"),
      },
    },
    mouth: {
      on: "bell",
      looks: {
        idle: mouth(5, 3.4),
        windup: mouth(6, 7),
        strike: mouth(15, 13),
        rest: mouth(6, 3),
        "rest drop": mouth(8, 6),
      },
    },
    // It nods off, and its nightcap goes with it.
    cap: {
      on: "bell",
      at: [0, 12],
      late: 0.12,
      hops: 0.25,
      glass: [
        {
          points: [
            34, 4, 32, -16, 18, -34, -6, -42, -32, -36, -50, -20, -58, 0, -47,
            4, -38, -10, -30, -12, -34, 4,
          ],
          colors: [NIGHTCAP],
          light: 1.14,
          outer: 6,
          painted: {
            deep: NIGHTCAP_DEEP,
            high: NIGHTCAP_HIGH,
            round: 22,
            strokes: [
              ...between(
                [-20, 6, -27, -16, -48, -14],
                [27, 6, 16, -30, -22, -38],
                4,
                (points) =>
                  line(points, 3.4, { paint: "#3a1488", strength: 0.75 }),
              ),
            ],
          },
        },
      ],
    },
    bobble: {
      on: "cap",
      at: [-53, 0],
      late: 0.6,
      hangs: true,
      glass: [
        {
          points: ring(0, 9, 11, 11).slice(0, 24),
          colors: [GOLD],
          light: 1.3,
          outer: 5,
          painted: {
            deep: GOLD_DEEP,
            high: GOLD_HIGH,
            strokes: [line([-10, 9, 0, 13, 10, 9], 3, { strength: 0.7 })],
          },
        },
      ],
    },
    band: {
      on: "bell",
      at: [0, 14],
      glass: [
        {
          points: [-34, -8, 0, -13, 34, -8, 39, 0, 34, 8, 0, 4, -34, 8, -39, 0],
          colors: ["#a878f0"],
          light: 1.15,
          outer: 6,
          painted: {
            deep: NIGHTCAP_DEEP,
            high: "#f4d8ff",
            round: 8,
            strokes: along([-34, 0, 0, -5, 34, 0], 9, (x, y) =>
              line([x - 1, y - 6, x + 1, y + 6], 2, {
                paint: "#4a1f9a",
                strength: 0.6,
              }),
            ),
          },
        },
      ],
    },
    leftRing: {
      on: "bell",
      light: "#ffb03a",
      looks: {
        windup: ringing(-1, "#ffb03a"),
        strike: ringing(-1, "#fff0a0"),
      },
    },
    rightRing: {
      on: "bell",
      light: "#ffb03a",
      looks: {
        windup: ringing(1, "#ffb03a"),
        strike: ringing(1, "#fff0a0"),
      },
    },
  },
  poses: {
    idle: { pose: { ...SILENT } },
    // It swings higher and higher, with its eyes shut.
    windup: {
      pose: {
        bell: { tall: 0.05, wide: -0.07, y: 0 },
        leftHand: { turn: 2.1 },
        rightHand: { turn: -2.1 },
      },
      steps: 24,
      ease: overshoot,
    },
    strike: {
      pose: {
        bell: { tall: -0.1, wide: 0.1, y: 6 },
        leftHand: { turn: 1.1 },
        rightHand: { turn: -1.1 },
        leftRing: { wide: 0.35, tall: 0.2, y: -8 },
        rightRing: { wide: 0.35, tall: 0.2, y: -8 },
      },
      steps: 5,
    },
    rest: {
      pose: {
        ...SILENT,
        bell: { y: 6, tall: -0.05, wide: -0.03 },
        clapper: { y: 4 },
      },
      steps: 14,
      ease: easeOut,
    },
    // It holds on to nothing with both hands, and makes itself heavy.
    "windup drop": {
      pose: {
        ...SILENT,
        bell: { tall: -0.12, wide: 0.12, y: 4 },
        cap: { y: 5, tall: -0.1 },
        clapper: { y: 14 },
        leftHand: { turn: 2.6, y: -8 },
        rightHand: { turn: -2.6, y: -8 },
      },
      steps: 30,
      ease: creep,
    },
    // Straight down, mouth first, with its cap flying after it.
    "strike drop": {
      pose: {
        ...SILENT,
        bell: { tall: 0.04, wide: -0.1, y: 6 },
        cap: { y: -3, tall: 0.04 },
        band: { y: -1 },
        clapper: { y: 16 },
        leftHand: { turn: 2.7 },
        rightHand: { turn: -2.7 },
      },
      steps: 5,
    },
    // It rings with it from top to bottom.
    "rest drop": {
      pose: {
        ...SILENT,
        bell: { tall: -0.24, wide: 0.13, y: 38 },
        leftTail: { y: -24, wide: -0.6 },
        rightTail: { y: -24, wide: -0.6 },
        cap: { y: 12, turn: 0.12, tall: -0.12 },
        band: { y: 10, turn: 0.12 },
        clapper: { y: -14 },
        leftHand: { turn: 0.75, y: 14 },
        rightHand: { turn: -0.75, y: 14 },
      },
      steps: 6,
      ease: overshoot,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time }) {
    if (attack === "drop" && mood !== "idle") {
      const rung = mood === "rest" ? Math.exp(-moodSteps / 26) : 0
      const strain = mood === "windup" ? moodSteps / 40 : 0
      return {
        bell: {
          turn:
            Math.sin(moodSteps * 0.8) * (rung * 0.14 + strain * 0.05) +
            (mood === "rest" ? Math.sin(time * 0.1) * 0.03 : 0),
        },
      }
    }
    const isWarning = mood === "windup"
    const wide = isWarning ? Math.min(0.13, 0.05 + moodSteps * 0.005) : 0.08
    const swing = isWarning
      ? Math.sin(moodSteps * 0.3) * wide
      : Math.sin(time * 0.07) * wide
    const rings = isWarning || mood === "strike"
    const hum = Math.sin(time * 0.8) * 0.12
    return {
      bell: {
        turn: mood === "strike" ? Math.sin(moodSteps * 0.9) * 0.1 : swing,
      },
      leftHand: { turn: Math.sin(time * 0.06) * 0.25 },
      rightHand: { turn: -Math.sin(time * 0.06 + 0.8) * 0.25 },
      ...(rings && {
        leftRing: { wide: hum, tall: hum * 0.5 },
        rightRing: { wide: hum, tall: hum * 0.5 },
      }),
    }
  },
  glow: { color: "#2a8aa0", floor: "#5ae0d0" },
  splinters: [MOON, MOON_HIGH, NIGHTCAP, GOLD, MOON_DEEP],
}
