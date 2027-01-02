import { between, line, ring, round, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { mouthAt } from "./pieces"

const MOON = "#ffe08a"
const MOON_DEEP = "#b04a7a"
const MOON_HIGH = "#fffbd8"
const CAP = "#4a62d8"
const CAP_DEEP = "#2a1470"
const CAP_HIGH = "#b0d0ff"
const WOOL = "#f8ecd0"
const WOOL_DEEP = "#9a6a9a"
const WOOL_HIGH = "#ffffff"
const NIGHT = "#1c0e40"

/** The middle of it, over its foot. */
const MIDDLE = -78
const FAR = 77
/** It goes round from the tip over its brow to the tip under its chin. */
const back = ring(0, 0, FAR, FAR, -0.95, -Math.PI * 2 + 1.0)

/** A crescent, and the face is where it is hollow. */
const moon = (color: string, light: number): Glass => [
  {
    points: [
      ...back,
      // Chin, lips, nose and brow.
      28,
      50,
      24,
      40,
      30,
      28,
      24,
      20,
      30,
      12,
      56,
      4,
      54,
      -6,
      36,
      -14,
      24,
      -28,
      27,
      -44,
      36,
      -56,
    ],
    colors: [color],
    light,
    outer: 7,
    painted: {
      deep: MOON_DEEP,
      high: MOON_HIGH,
      round: 34,
      relief: 0.9,
      hatch: 0.1,
      strokes: [
        // Its cheek, and the old holes of a moon.
        spot(round(4, 18, 13, 11), "#ffa86a", { strength: 0.7 }),
        spot(round(-46, 14, 11, 9), "#dd9a5a", { strength: 0.7 }),
        spot(round(-30, 46, 8, 7), "#dd9a5a", { strength: 0.7 }),
        spot(round(-52, -18, 6, 6), "#dd9a5a", { strength: 0.7 }),
        line([34, 8, 44, 11, 53, 6], 3.4, { paint: "#a8506a" }),
      ],
    },
  },
]

const EYE = {
  at: [[6, -12]],
  size: 15,
  color: "#9adcff",
  high: "#f4ffff",
  dark: NIGHT,
} as const

/** Its lid, while it sleeps. */
const ASLEEP: Glass = [
  {
    points: [
      -13, -16, -4, -8, 6, -6, 16, -10, 23, -17, 22, -8, 13, -1, 4, 1, -7, -3,
    ],
    colors: [NIGHT],
    light: 0.3,
    outer: 2,
    painted: { deep: NIGHT, high: NIGHT },
  },
]

const mouth = mouthAt(22, 30, 2.4)

/** It is cold up there at night. */
const cap: Glass = [
  {
    points: [
      -52, -46, -34, -72, -6, -82, 26, -79, 56, -64, 72, -40, 75, -22, 64, -24,
      52, -42, 36, -50, 6, -52, -28, -46, -44, -34,
    ],
    colors: [CAP],
    light: 1.12,
    outer: 7,
    painted: {
      deep: CAP_DEEP,
      high: CAP_HIGH,
      round: 20,
      strokes: between(
        [-40, -54, -6, -66, 40, -56],
        [-28, -68, 6, -80, 56, -60],
        2,
        (points) => line(points, 6, { paint: "#dce8ff", width: [6] }),
      ),
    },
  },
  {
    points: [
      -56, -38, -40, -52, -8, -60, 28, -56, 44, -46, 38, -36, 4, -44, -28, -36,
      -50, -24,
    ],
    colors: [WOOL],
    light: 1.15,
    outer: 5.5,
    painted: { deep: WOOL_DEEP, high: WOOL_HIGH, round: 8 },
  },
]

const bobble: Glass = [
  {
    points: round(0, 8, 13),
    colors: [WOOL],
    light: 1.2,
    outer: 5.5,
    painted: { deep: WOOL_DEEP, high: WOOL_HIGH, round: 10 },
  },
]

/** The moon, as large as a barn door, asleep on its rod. */
export const moonbob: FoeGlass = {
  scale: 1.12,
  trick: ["cap"],
  // So large a thing hardly gives.
  gives: 0.5,
  parts: {
    bob: { at: [0, MIDDLE] },
    moon: {
      on: "bob",
      late: 0.35,
      points: Math.PI / 2,
      looks: {
        idle: moon(MOON, 1.02),
        windup: moon("#fff0a8", 1.2),
        strike: moon("#fff0a8", 1.2),
        rest: moon("#e0c0a8", 0.9),
      },
    },
    eyes: {
      on: "moon",
      looks: {
        idle: ASLEEP,
        windup: lamps(EYE, "wide", true),
        strike: lamps(EYE, "angry", true),
        rest: lamps(EYE, "dazed"),
      },
    },
    mouth: {
      on: "moon",
      looks: {
        idle: mouth(5, 4),
        windup: mouth(7, 8),
        strike: mouth(9, 12),
        rest: mouth(7, 5),
      },
    },
    cap: { on: "moon", late: 0.08, glass: cap },
    bobble: { on: "cap", at: [70, -24], late: 0.6, hangs: true, glass: bobble },
  },
  poses: {
    idle: { pose: { moon: { turn: 0.12 } } },
    // It starts up, wide awake.
    windup: {
      pose: { bob: { wide: 0.02, tall: 0.02 }, moon: { turn: -0.22 } },
      steps: 14,
      ease: overshoot,
    },
    strike: { pose: { moon: { turn: 0.06 } }, steps: 10 },
    rest: { pose: { moon: { turn: 0.3 } }, steps: 20, ease: easeOut },
  },
  stirs({ foe: { mood }, time, ahead }) {
    const breath = Math.sin(time * 0.04)
    const isAsleep = mood === "idle"
    return {
      bob: {
        wide: isAsleep ? breath * 0.02 : 0,
        tall: isAsleep ? breath * 0.02 : 0,
      },
      moon: {
        turn:
          (isAsleep ? breath * 0.07 : 0) +
          (mood === "rest" ? Math.sin(time * 0.1) * 0.16 : 0) -
          (mood === "strike" ? ahead * 0.012 : 0),
      },
      mouth: { tall: isAsleep ? breath * 0.5 : 0 },
      eyes: { x: mood === "strike" ? -ahead * 0.2 : 0 },
    }
  },
  glow: { color: "#b08a4a", floor: "#ffe8a0" },
  splinters: [WOOL, CAP, MOON, MOON_HIGH, "#ffa86a"],
}
