import { line, ring, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, overshoot, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { NIGHT } from "./pieces"

const RUBBER = "#ffa678"
const RUBBER_HIGH = "#fff2c8"
const RUBBER_DEEP = "#a8487c"
const SLEEVE = "#2f62d0"
const SLEEVE_HIGH = "#96d4ff"
const SLEEVE_DEEP = "#1c1470"
const CARD = "#fbeec4"

const rubber = { deep: RUBBER_DEEP, high: RUBBER_HIGH }

const EYES = {
  at: [
    [-13, -3],
    [13, -3],
  ],
  size: 11.5,
  color: "#ffc23a",
  high: "#fff8c0",
} as const
const eyes = (look: Look, isRaging = false): Glass =>
  lamps(EYES, look, isRaging)
const mouth = (points: readonly number[]): Glass => [
  { points: [...points], colors: [NIGHT], light: 0.4, outer: 2.4, painted: {} },
]

/** An eraser, worn down at one corner, that has never made a mistake itself. */
export const rubric: FoeGlass = {
  scale: 0.6,
  parts: {
    slab: {
      at: [0, 0],
      glass: [
        {
          // It leans into its work, and its lower corner is gone by now.
          points: [
            -66, -3, -62, 0, 34, 0, 49, -7, 58, -22, 76, -84, 74, -96, 66, -100,
            -30, -100, -38, -94,
          ],
          colors: [RUBBER],
          light: 1.12,
          painted: {
            ...rubber,
            round: 26,
            hatch: 0.08,
            grain: 0.1,
            strokes: [
              // What it has rubbed has stayed on it.
              wash([30, -4, 48, -12, 60, -30], 12, 0.7),
              line([32, -9, 43, -13, 50, -24], 2.4, { strength: 0.6 }),
              spot(ring(66, -80, 3.4, 2.6).slice(0, 24), RUBBER_DEEP),
              wash([8, -96, 4, -50, -10, -4], 8, 0.6),
            ],
          },
        },
      ],
    },
    sleeve: {
      on: "slab",
      at: [-32, -50],
      late: 0.08,
      glass: [
        {
          points: [
            -42, 48, -34, 56, 10, 56, 18, 48, 45, -48, 38, -57, -5, -57, -14,
            -48,
          ],
          colors: [SLEEVE],
          light: 1.08,
          painted: {
            deep: SLEEVE_DEEP,
            high: SLEEVE_HIGH,
            round: 18,
            hatch: 0.1,
            strokes: [
              line([22, 50, 36, 0, 44, -50], 2.6, {
                paint: "light",
                strength: 0.6,
              }),
            ],
          },
        },
        {
          // A band of card, with a name on it: that was rubbed out as well.
          points: [-32, 16, 24, 16, 34, -20, -21, -20],
          colors: [CARD],
          isSharp: true,
          light: 1.16,
          outer: 4,
          painted: {
            deep: "#a08ab8",
            high: "#fffbe4",
            round: 9,
            strokes: [
              wash([-16, -2, 4, -6, 24, -3], 9, 0.35, SLEEVE),
              line([-12, 5, 2, 2, 14, 6], 2, { paint: SLEEVE, strength: 0.4 }),
            ],
          },
        },
      ],
    },
    face: { on: "slab", at: [33, -62] },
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
    mouth: {
      on: "face",
      at: [2, 22],
      looks: {
        idle: mouth([-12, 0, 0, -4, 12, 1, 0, 1]),
        windup: mouth([-14, -4, 14, -4, 11, 6, -11, 6]),
        strike: mouth([-15, -6, 15, -6, 11, 7, -11, 7]),
        rest: mouth([-10, 2, 0, -5, 10, 2, 0, 5]),
        "rest aghast": mouth(ring(0, 3, 7, 11).slice(0, 24)),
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
        slab: { turn: -0.16 },
        face: { x: 3, y: -4 },
      },
      steps: 40,
      ease: creep,
    },
    strike: {
      pose: {
        slab: { turn: 0.07, tall: -0.14, wide: 0.04 },
        sleeve: { x: -7 },
        face: { x: 6, y: 5 },
      },
      steps: 4,
      ease: thump,
    },
    rest: { pose: { slab: { tall: -0.1 }, face: { y: 4 } } },
    "rest aghast": {
      pose: {
        slab: { tall: 0.1, wide: -0.06 },
        face: { y: -5 },
        sleeve: { y: -5 },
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
    const scrub = isRubbing ? Math.sin(moodSteps * 1.05) : 0
    const isFlat = attack === "flat" && mood === "rest"
    return {
      all: { turn: isFlat ? Math.sin(moodSteps * 0.16) * 0.05 : 0 },
      slab: {
        x: scrub * 6 + Math.sin(time * 1.1) * rears * 3,
        turn: shuffle * 0.05 + scrub * 0.03,
        tall: mood === "idle" ? Math.sin(time * 0.05) * 0.012 : 0,
      },
      sleeve: { x: scrub * -5 },
    }
  },
  glow: { color: "#ff9a6a", floor: "#ffc48a" },
  splinters: [RUBBER, RUBBER_HIGH, SLEEVE, CARD],
}
