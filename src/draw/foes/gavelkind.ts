import { AIMED_STEPS } from "@/src/sim/foes/gavelkind"
import { between, line, wash } from "../glass/brush"
import { creep, easeOut, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { mouthAt } from "./pieces"

const WOOD = "#cc6c34"
const WOOD_LIGHT = "#ffc07a"
const WOOD_DEEP = "#7a2430"
const GOLD = "#f0b83a"
const GOLD_LIGHT = "#f4e4c0"

const wood = { deep: WOOD_DEEP, high: WOOD_LIGHT }

const EYES = {
  at: [
    [-18, -56],
    [28, -56],
  ],
  size: 15,
  color: "#ffc23a",
  high: "#fff8c0",
} as const
const mouth = mouthAt(6, -23, 3.4)

/** The great hammer of a judge. Nobody has held it for a long time. */
export const gavelkind: FoeGlass = {
  scale: 0.75,
  gives: 0.6,
  parts: {
    handle: {
      at: [0, -96],
      late: 0.06,
      glass: [
        {
          points: [
            -20, 8, -15, -30, -21, -92, -14, -112, -25, -132, -17, -152, 17,
            -152, 25, -132, 14, -112, 21, -92, 15, -30, 20, 8,
          ],
          colors: [WOOD],
          light: 1.04,
          painted: {
            ...wood,
            round: 14,
            grain: Math.PI / 2,
            strokes: [
              line([-14, -112, 0, -109, 14, -112], 3.6, { width: [3.6] }),
              wash([-16, -6, 0, 0, 16, -6], 12, 0.6),
            ],
          },
        },
      ],
    },
    head: {
      nods: 0.18,
      glass: [
        {
          // A barrel on its side, and its neck in the middle.
          points: [
            -96, -96, -24, -96, -20, -108, 20, -108, 24, -96, 96, -96, 96, -6,
            -96, -6,
          ],
          colors: [WOOD],
          isSharp: true,
          light: 1.04,
          outer: 6.5,
          painted: {
            ...wood,
            round: 30,
            grain: 0,
            hatch: 0.1,
            strokes: [
              ...between(
                [-88, -84, 0, -88, 88, -84],
                [-88, -14, 0, -10, 88, -14],
                5,
                (points, i) =>
                  line(points, i % 2 ? 2 : 3, {
                    paint: WOOD_DEEP,
                    strength: 0.45,
                  }),
              ),
              wash([-88, -14, 0, -10, 88, -14], 14, 0.5),
            ],
          },
        },
        // What it strikes with, at both ends.
        ...[-1, 1].map((way) => ({
          points: [
            way * 64,
            -106,
            way * 106,
            -112,
            way * 113,
            -104,
            way * 113,
            -8,
            way * 106,
            0,
            way * 64,
            -4,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.1,
          outer: 6.5,
          painted: {
            high: "#fff4b0",
            deep: "#8a3a2a",
            round: 12,
            grain: Math.PI / 2,
          },
        })),
      ],
    },
    eyes: {
      on: "head",
      blinks: true,
      looks: {
        idle: lamps(EYES, "sly"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "angry", true),
        rest: lamps(EYES, "dazed"),
      },
    },
    mouth: {
      on: "head",
      looks: {
        idle: mouth(13, 3.4),
        windup: mouth(9, 9),
        strike: mouth(24, 13),
        rest: mouth(13, 6),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // Its handle goes back, as if an arm had it.
    windup: {
      pose: {
        all: { turn: -0.13 },
        handle: { turn: -0.24, tall: 0.04 },
      },
      steps: 46,
      ease: creep,
    },
    strike: {
      pose: {
        all: { wide: -0.03 },
        handle: { turn: 0.04 },
      },
      steps: 4,
      ease: thump,
    },
    rest: {
      pose: {
        all: { tall: -0.08, wide: 0.05 },
      },
      steps: 7,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, ahead }) {
    const isCalm = mood === "idle"
    const sway = Math.sin(time * 0.045)
    /** It pulls and pulls, but its head doesn't come out. */
    const tug = mood === "rest" ? Math.sin(moodSteps * 0.34) : 0
    // So heavy that it hangs behind wherever it goes.
    const lean = isCalm ? ahead * -0.022 : 0
    const isSet = mood === "windup" && moodSteps > AIMED_STEPS
    return {
      all: {
        y: isCalm ? sway * 7 : 0,
        turn: lean + (isCalm ? sway * 0.03 : tug * 0.05),
      },
      handle: {
        turn: lean * 1.6 + tug * 0.14 + (isSet ? Math.sin(time) * 0.02 : 0),
      },
    }
  },
  glow: { color: "#c0703a", floor: "#ffa85a" },
  splinters: [WOOD, GOLD, GOLD_LIGHT, WOOD_LIGHT, WOOD_DEEP],
}
