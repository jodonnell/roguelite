import { between, line, round, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, overshoot, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { NIGHT } from "./pieces"

const RUBBER = "#f58a78"
const RUBBER_HIGH = "#ffe0a8"
const RUBBER_DEEP = "#8a2f78"
const SLEEVE = "#2c6cc8"
const SLEEVE_HIGH = "#6ac8ff"
const SLEEVE_DEEP = "#1c1470"
const CARD = "#fbeec4"
const GRAPHITE = "#4a3a80"

const rubber = { deep: RUBBER_DEEP, high: RUBBER_HIGH }

const EYES = {
  at: [
    [-13, -2],
    [17, -2],
  ],
  size: 12.5,
  color: "#ffc23a",
  high: "#fff8c0",
} as const
const eyes = (look: Look, isRaging = false): Glass =>
  lamps(EYES, look, isRaging)
const mouth = (points: readonly number[]): Glass => [
  { points: [...points], colors: [NIGHT], light: 0.4, outer: 2.4, painted: {} },
]

/** One dark brow for both eyes, as somebody has who marks other people's work. */
const brow: Glass = [
  {
    points: [
      -34, -4, -22, -13, -6, -9, 4, -5, 14, -10, 30, -14, 38, -5, 28, -3, 14, 1,
      4, 5, -8, 1, -24, -2,
    ],
    colors: [GRAPHITE],
    light: 0.8,
    outer: 3,
    painted: {
      deep: NIGHT,
      high: "#8a78c0",
      round: 6,
      strokes: between([-26, -6, -20, -11], [26, -6, 32, -11], 9, (points) =>
        line(points, 1.8, { paint: "light", strength: 0.5 }),
      ),
    },
  },
]

const foot: Glass = [
  {
    points: [-13, 0, -14, -12, 2, -17, 17, -12, 21, 0],
    colors: [GRAPHITE],
    outer: 4.6,
    painted: { deep: NIGHT, high: "#9a8ad0", round: 7 },
  },
]

/** Where its coat of card has torn, as more and more of it was used up. */
const TORN = [
  14, 58, 25, 43, 17, 30, 31, 16, 25, 3, 38, -10, 32, -23, 45, -37, 40, -56,
]

/** An eraser, worn down at one corner, that has never made a mistake itself. */
export const rubric: FoeGlass = {
  scale: 0.6,
  parts: {
    farFoot: { at: [-92, 0], glass: foot },
    midFoot: { at: [-8, 0], glass: foot },
    nearFoot: { at: [70, 0], glass: foot },
    slab: {
      at: [0, -6],
      glass: [
        {
          // It leans into its work, jaw first, and its lower corner is gone by now.
          points: [
            -122, -6, -114, 0, 64, 0, 88, -5, 106, -18, 116, -40, 114, -56, 121,
            -82, 116, -98, 100, -104, -78, -104, -96, -96,
          ],
          colors: [RUBBER],
          light: 1.02,
          inner: 3.4,
          painted: {
            ...rubber,
            round: 34,
            relief: 1.15,
            hatch: 0.1,
            grain: 0.1,
            strokes: [
              // The edge on which it was cut, and which is still as good as new.
              wash([30, -98, 74, -97, 112, -93], 8, 0.7, "light"),
              line([30, -87, 76, -87, 116, -82], 2.4, { strength: 0.4 }),
              // All that it has rubbed out has stayed on its chin, like a beard.
              wash([54, -8, 84, -12, 104, -28], 17, 0.75, GRAPHITE),
              ...between([58, -18, 62, -8], [104, -42, 110, -32], 6, (points) =>
                line(points, 2.4, { strength: 0.55 }),
              ),
            ],
          },
        },
      ],
    },
    sleeve: {
      on: "slab",
      at: [-10, -50],
      late: 0.08,
      glass: [
        {
          points: [-123, 48, -116, 58, ...TORN, -74, -60, -94, -50],
          colors: [SLEEVE],
          isSharp: true,
          light: 0.96,
          outer: 6,
          painted: {
            deep: SLEEVE_DEEP,
            high: SLEEVE_HIGH,
            round: 24,
            hatch: 0.14,
            grain: 1.3,
            strokes: [
              wash([-106, 46, -92, 0, -76, -48], 12, 0.55),
              // The paper below its print, all along the tear.
              line([10, 50, 21, 42, 13, 30, 26, 16, 21, 3], 3, {
                paint: "#d8f0ff",
                width: [3],
                strength: 0.8,
              }),
              line([21, 3, 33, -10, 27, -23, 40, -37, 36, -52], 3, {
                paint: "#d8f0ff",
                width: [3],
                strength: 0.8,
              }),
            ],
          },
        },
        {
          // A band of card, with a name on it: that was rubbed out as well.
          points: [-113, 17, 29, 17, 26, 3, 37, -10, 34, -19, -102, -19],
          colors: [CARD],
          isSharp: true,
          light: 1.04,
          outer: 3.6,
          painted: {
            deep: "#a08ab8",
            high: "#fffbe4",
            round: 9,
            strokes: [
              wash([-80, -2, -30, -6, 16, -3], 9, 0.35, SLEEVE),
              line([-70, 5, -40, 1, -8, 6], 2.6, {
                paint: SLEEVE,
                strength: 0.5,
              }),
            ],
          },
        },
      ],
    },
    face: { on: "slab", at: [77, -62], nods: 0.12 },
    eyes: {
      on: "face",
      blinks: true,
      looks: {
        idle: eyes("tired"),
        windup: eyes("angry", true),
        strike: eyes("angry", true),
        rest: eyes("tired"),
        "rest aghast": eyes("wide"),
        "rest flat": eyes("dazed"),
      },
    },
    brow: { on: "face", at: [0, -16], late: 0.1, hops: 0.3, glass: brow },
    mouth: {
      on: "face",
      at: [10, 24],
      looks: {
        idle: mouth([-12, 0, 0, -4, 12, 1, 0, 1]),
        windup: mouth([-14, -4, 14, -4, 11, 6, -11, 6]),
        strike: mouth([-15, -6, 15, -6, 11, 7, -11, 7]),
        rest: mouth([-10, 2, 0, -5, 10, 2, 0, 5]),
        "rest aghast": mouth(round(0, 3, 7, 11)),
        "rest flat": mouth([-11, 3, 0, -4, 11, 3, 0, 0]),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    "idle hop": {
      pose: { all: { tall: 0.12, wide: -0.08, turn: -0.08 } },
      steps: 5,
    },
    // It rears up on its back edge, and rubs its hands, if it had any.
    windup: {
      pose: {
        slab: { turn: -0.13, x: -5 },
        face: { x: 3, y: -4 },
        brow: { y: 6, tall: 0.15 },
        farFoot: { x: -2 },
        nearFoot: { x: 16, turn: -0.6, y: -12 },
      },
      steps: 40,
      ease: creep,
    },
    strike: {
      pose: {
        slab: { turn: 0.07, tall: -0.14, wide: 0.04 },
        sleeve: { x: -7 },
        face: { x: 6, y: 5 },
        brow: { y: 6, tall: 0.15 },
        farFoot: { x: -14, turn: 0.35 },
        nearFoot: { x: -16, turn: 0.25 },
      },
      steps: 4,
      ease: thump,
    },
    rest: {
      pose: { slab: { tall: -0.1 }, face: { y: 4 }, brow: { turn: 0.1, y: 2 } },
    },
    "rest aghast": {
      pose: {
        slab: { tall: 0.1, wide: -0.06 },
        face: { y: -3 },
        sleeve: { y: -5 },
        brow: { y: -7, turn: -0.12 },
      },
      steps: 7,
      ease: overshoot,
    },
    // On its back, with its worn corner in the air.
    "rest flat": {
      pose: {
        all: { turn: Math.PI, y: -98 },
        face: { y: 4 },
        sleeve: { y: -5, x: -2 },
        brow: { turn: 0.14 },
      },
      steps: 5,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, walked }) {
    const isRubbing = mood === "strike"
    const shuffle = mood === "idle" ? Math.sin(walked * 0.12) : 0
    // Harder and harder on the spot, before it goes.
    const rears = mood === "windup" ? Math.min(1, moodSteps / 30) : 0
    /** It gets heavier on one foot, then on the other, and never stops grumbling. */
    const isCalm = mood === "idle"
    const grumbles = isCalm ? Math.sin(time * 0.06) : 0
    const chews = isCalm ? Math.max(0, Math.sin(time * 0.045)) ** 4 : 0
    const scrub = isRubbing ? Math.sin(moodSteps * 1.05) : 0
    // With its feet in the air it would like to walk away.
    const isFlat = attack === "flat" && mood === "rest"
    const kick = isFlat ? Math.sin(time * 0.3) * 0.4 : 0
    // It goes as a caterpillar does: it draws itself together, and stretches.
    const inch = mood === "idle" ? Math.sin(walked * 0.075) : 0
    return {
      all: {
        turn: isFlat ? Math.sin(moodSteps * 0.16) * 0.05 : 0,
        wide: inch * 0.07,
        tall: inch * -0.1,
      },
      slab: {
        x: scrub * 6 + Math.sin(time * 1.1) * rears * 3,
        turn: scrub * 0.03 + grumbles * 0.02,
        tall: grumbles * 0.015,
      },
      sleeve: {
        x: scrub * -5 + grumbles * 1.5,
        y: isCalm ? -1 - grumbles * 2 : 0,
      },
      brow: { y: chews * Math.sin(time * 0.4) * 3, turn: grumbles * 0.05 },
      mouth: { x: chews * Math.sin(time * 0.4) * 3 },
      farFoot: { turn: shuffle * 0.4 + kick, x: scrub * 5 },
      midFoot: { turn: shuffle * -0.4 + kick, x: scrub * 5 },
      nearFoot: { turn: shuffle * 0.4 - kick, x: scrub * 5 },
    }
  },
  glow: { color: "#ff9a6a", floor: "#ffc48a" },
  splinters: [RUBBER, RUBBER_HIGH, SLEEVE, CARD],
}
