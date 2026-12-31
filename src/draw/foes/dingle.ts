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
import { easeOut, overshoot } from "../pose"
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

/** The ghost of a small bell, that keeps others from harm. */
export const dingle: FoeGlass = {
  scale: 0.53,
  trick: ["clapper"],
  parts: {
    // It hangs from up here, and swings to and fro.
    bell: { at: [0, -106], late: 0.1, points: Math.PI / 2 },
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
    eyes: {
      on: "bell",
      blinks: true,
      looks: {
        idle: dingleEyes("sly"),
        windup: dingleEyes("shut"),
        strike: dingleEyes("wide", "#e81c10"),
        rest: dingleEyes("tired"),
      },
    },
    mouth: {
      on: "bell",
      looks: {
        idle: mouth(5, 3.4),
        windup: mouth(6, 7),
        strike: mouth(15, 13),
        rest: mouth(6, 3),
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
    idle: { pose: { leftRing: { wide: -0.4 }, rightRing: { wide: -0.4 } } },
    // It swings higher and higher, with its eyes shut.
    windup: {
      pose: { bell: { tall: 0.05, wide: -0.07, y: 0 } },
      steps: 24,
      ease: overshoot,
    },
    strike: {
      pose: {
        bell: { tall: -0.1, wide: 0.1, y: 6 },
        leftRing: { wide: 0.35, tall: 0.2, y: -8 },
        rightRing: { wide: 0.35, tall: 0.2, y: -8 },
      },
      steps: 5,
    },
    rest: {
      pose: {
        bell: { y: 6, tall: -0.05, wide: -0.03 },
        clapper: { y: 4 },
        leftRing: { wide: -0.4 },
        rightRing: { wide: -0.4 },
      },
      steps: 14,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time }) {
    const isWarning = mood === "windup"
    const wide = isWarning ? Math.min(0.13, 0.05 + moodSteps * 0.005) : 0.08
    const swing = isWarning
      ? Math.sin(moodSteps * 0.3) * wide
      : Math.sin(time * 0.07) * wide
    const hum = Math.sin(time * 0.8) * 0.12
    return {
      bell: {
        turn: mood === "strike" ? Math.sin(moodSteps * 0.9) * 0.1 : swing,
      },
      leftRing: { wide: hum, tall: hum * 0.5 },
      rightRing: { wide: hum, tall: hum * 0.5 },
    }
  },
  glow: { color: "#2a8aa0", floor: "#5ae0d0" },
  splinters: [MOON, MOON_HIGH, NIGHTCAP, GOLD, MOON_DEEP],
}
