import {
  along,
  alongLines,
  between,
  line,
  ring,
  spot,
  wash,
} from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { NIGHT } from "./pieces"

const COPPER = "#d8683a"
const COPPER_LIGHT = "#ffd08a"
const COPPER_DEEP = "#6a1a54"
const TIN = "#7ab8c8"
const TIN_LIGHT = "#e8ffff"
const TIN_DEEP = "#24488a"
const APRON = "#1f8aa0"
const GOLD = "#f0b83a"
const OIL = "#ff8ae0"

const tin = { deep: TIN_DEEP, high: TIN_LIGHT }

const foot: Glass = [
  {
    points: [-12, 0, -13, -13, 5, -15, 19, -8, 21, 1],
    colors: ["#40408a"],
    painted: { high: "#9ab0f0", deep: "#180a40" },
  },
]

const EYES = {
  at: [
    [1, -36],
    [28, -36],
  ],
  size: 10.5,
  color: "#8af0e0",
  high: "#f4fff4",
} as const

const mouth = (a: number, b: number): Glass => [
  {
    points: ring(15, -14, a, b).slice(0, 24),
    colors: [NIGHT],
    light: 0.4,
    outer: 2.6,
    painted: {},
  },
]

/** An oilcan with an apron, always in a hurry on behalf of others. */
export const slipsmith: FoeGlass = {
  scale: 0.62,
  parts: {
    farFoot: { at: [-20, 0], glass: foot },
    nearFoot: { at: [14, 0], glass: foot },
    lever: {
      at: [-40, -46],
      isBehind: true,
      glass: [
        {
          points: limb(
            [8, 16, -8, 8, -14, -10, -6, -28, 10, -34],
            [6, 6, 6, 6, 5],
          ),
          colors: [TIN],
          painted: tin,
        },
      ],
    },
    can: {
      at: [0, -10],
      hops: 0.35,
      glass: [
        {
          points: [
            -48, 0, -50, -22, -38, -52, -14, -84, 14, -84, 38, -52, 50, -22, 48,
            0, 0, 5,
          ],
          colors: [COPPER],
          light: 1.06,
          cut: alongLines([-60, -60, 0, -55, 60, -60]),
          painted: {
            deep: COPPER_DEEP,
            high: COPPER_LIGHT,
            round: 36,
            hatch: 0.12,
            strokes: [
              // The seam, and the hammer that closed it.
              ...along([-34, -61, 0, -57, 34, -61], 7, (x, y) =>
                spot(ring(x, y - 2, 2.6).slice(0, 24), GOLD),
              ),
              ...between(
                [-40, -48, -46, -24],
                [-24, -46, -28, -24],
                3,
                (points) => line(points, 2, { strength: 0.4 }),
              ),
              line([-10, -78, 0, -75, 10, -78], 2.6, { width: [2.6] }),
              wash([-36, -50, 0, -46, 36, -50], 8, 0.4),
              // Green, where it has dripped for years.
              wash([-30, -40, -31, -26], 7, 0.35, "#3ac8a0"),
            ],
          },
        },
      ],
    },
    apron: {
      on: "can",
      glass: [
        {
          points: [-44, -20, 46, -20, 46, -2, 30, 6, 4, 8, -30, 6, -46, -2],
          colors: [APRON],
          painted: {
            deep: "#142a6a",
            high: "#7af0e0",
            round: 14,
            strokes: [
              // A pocket, and what it wiped its hands on.
              line([-34, -12, -33, 0, -18, 2, -16, -11, -34, -12], 2.2, {
                width: [2.2],
                strength: 0.7,
              }),
              wash([30, -8, 36, -4], 8, 0.5, COPPER_DEEP),
              ...along([-40, -17, 42, -17], 13, (x, y) =>
                line([x - 2, y, x + 2, y], 1.8, {
                  width: [1.8],
                  paint: "#c0fff0",
                  strength: 0.7,
                }),
              ),
            ],
          },
        },
      ],
    },
    // It can't look past its own nose.
    nose: {
      on: "can",
      at: [8, -76],
      late: 0.16,
      points: -0.6,
      glass: [
        {
          points: limb(
            [-10, 6, 4, -14, 26, -26, 48, -22, 62, -10],
            [13, 11, 8, 6, 5],
          ),
          colors: [TIN],
          light: 1.1,
          painted: {
            ...tin,
            strokes: between(
              [2, -26, 8, -16, 14, -10],
              [44, -30, 44, -22, 42, -15],
              4,
              (points) => line(points, 2.4, { strength: 0.6 }),
            ),
          },
        },
        {
          points: ring(63, -8, 8).slice(0, 24),
          colors: [GOLD],
          light: 1.2,
          outer: 4,
          painted: { high: "#fff4b0", deep: "#8a3a2a" },
        },
      ],
    },
    drop: {
      on: "nose",
      at: [66, 2],
      late: 0.6,
      hangs: true,
      glass: [
        {
          points: [0, -8, 7, 6, 0, 13, -7, 6],
          colors: [OIL],
          light: 1.5,
          outer: 2.4,
          painted: { high: "#fff0ff", deep: "#a03ad0" },
        },
      ],
    },
    eyes: {
      on: "can",
      blinks: true,
      looks: {
        idle: lamps(EYES, "calm"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "wide", true),
        rest: lamps(EYES, "dazed"),
      },
    },
    mouth: {
      on: "can",
      looks: {
        idle: mouth(8, 3),
        windup: mouth(6, 6),
        strike: mouth(12, 9),
        rest: mouth(9, 8),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // It pumps itself up, and its nose goes back.
    windup: {
      pose: {
        can: { wide: 0.12, tall: -0.12, turn: -0.12 },
        nose: { turn: -0.5, x: -8 },
        lever: { x: -6, turn: -0.35 },
        drop: { tall: 0.8, wide: 0.5 },
      },
      steps: 40,
      ease: creep,
    },
    strike: {
      pose: {
        can: { wide: -0.1, tall: 0.1, turn: 0.1 },
        nose: { turn: 0.22, wide: 0.06 },
        lever: { x: 4, turn: 0.35 },
        drop: { tall: -1, wide: -1 },
      },
      steps: 5,
      ease: overshoot,
    },
    // It has slipped too, and sits there.
    rest: {
      pose: {
        can: { turn: -0.34, y: 8, x: -4, wide: 0.05, tall: -0.08 },
        nose: { turn: 0.55 },
        farFoot: { turn: -0.9, x: 26, y: -2 },
        nearFoot: { turn: -0.9, x: 14, y: -2 },
        drop: { tall: -0.4, wide: -0.4 },
      },
      steps: 9,
      ease: overshoot,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked }) {
    const step = Math.sin(walked / 7)
    const sway = Math.sin(time * 0.09)
    const isCalm = mood === "idle"
    const pump = mood === "windup" ? Math.sin(moodSteps * 0.45) : 0
    return {
      farFoot: { turn: isCalm ? step * 0.55 : 0 },
      nearFoot: { turn: isCalm ? -step * 0.55 : 0 },
      can: {
        turn: isCalm ? step * 0.05 : 0,
        tall: sway * 0.015 + pump * 0.04,
      },
      nose: { turn: isCalm ? sway * 0.05 : 0 },
      lever: { turn: pump * 0.2 },
      drop: { tall: isCalm ? ((time % 90) / 90) * 0.7 - 0.4 : 0 },
    }
  },
  glow: { color: "#c0502a", floor: "#ff9a6a" },
  splinters: [COPPER, TIN, APRON, OIL, GOLD],
}
