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
import { creep, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { mouthAt } from "./pieces"

const COPPER = "#d8683a"
const COPPER_LIGHT = "#ffc47a"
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
    [-3, -42],
    [26, -42],
  ],
  size: 12,
  color: "#8af0e0",
  high: "#f4fff4",
} as const

const mouth = mouthAt(15, -20)

const FLAT = { wide: -1, tall: -1 }

/** An oilcan with an apron, always in a hurry on behalf of others. */
export const slipsmith: FoeGlass = {
  scale: 0.62,
  parts: {
    farFoot: { at: [-20, 0], glass: foot },
    nearFoot: { at: [14, 0], glass: foot },
    // It pumps itself up with this.
    lever: {
      at: [-28, -52],
      isBehind: true,
      late: 0.06,
      glass: [
        {
          points: limb([14, 8, -6, 2, -20, -8, -27, -24], [6, 6, 5.5, 5]),
          colors: [TIN],
          painted: tin,
        },
        {
          points: round(-28, -29, 10.5),
          colors: [GOLD],
          light: 1.2,
          outer: 5,
          painted: { high: "#fff4b0", deep: "#8a3a2a", round: 6 },
        },
      ],
    },
    // The rag that it wipes everything with.
    rag: {
      at: [-40, -40],
      late: 0.6,
      bends: [2.7, 2.1, 1.8],
      glass: [
        {
          points: [-4, -7, 11, -8, 28, -10, 25, -2, 29, 6, 22, 9, 11, 7, -4, 7],
          colors: [APRON],
          isSharp: true,
          outer: 4.4,
          painted: { deep: "#142a6a", high: "#7af0e0" },
        },
      ],
    },
    can: {
      at: [0, -10],
      hops: 0.35,
      glass: [
        {
          // A belly that holds more than one thinks, and hardly any neck.
          points: [
            -47, 2, -55, -14, -50, -38, -33, -60, -14, -72, -10, -88, 14, -88,
            18, -72, 36, -60, 51, -38, 55, -14, 47, 2, 0, 6,
          ],
          colors: [COPPER],
          light: 0.98,
          cut: alongLines([-60, -73, 0, -68, 60, -73]),
          painted: {
            deep: COPPER_DEEP,
            high: COPPER_LIGHT,
            round: 36,
            hatch: 0.12,
            strokes: [
              // The seam, and the hammer that closed it.
              ...along([-26, -62, 0, -59, 30, -62], 6, (x, y) =>
                spot(round(x, y, 2.6), GOLD),
              ),
              ...between(
                [-40, -48, -46, -24],
                [-24, -46, -28, -24],
                3,
                (points) => line(points, 2, { strength: 0.4 }),
              ),
              wash([-14, -72, 0, -69, 16, -72], 7, 0.45),
              // The light of a lamp, all along its belly.
              line([36, -52, 46, -36, 48, -18], 4, {
                paint: "light",
                strength: 0.7,
              }),
            ],
          },
        },
      ],
    },
    apron: {
      on: "can",
      glass: [
        {
          points: [
            -36, -9, -10, -6, 22, -6, 46, -10, 48, 2, 34, 9, 12, 8, 2, 13, -10,
            8, -30, 9, -38, 2,
          ],
          colors: [APRON],
          painted: {
            deep: "#142a6a",
            high: "#7af0e0",
            round: 14,
            strokes: [
              // What it wiped its hands on.
              wash([30, -4, 36, 0], 8, 0.5, COPPER_DEEP),
              ...along([-34, -5, -10, -2, 22, -2, 44, -6], 11, (x, y) =>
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
      nods: 0.12,
      glass: [
        {
          points: limb(
            [-8, 4, -2, -20, 9, -40, 27, -54, 46, -54, 55, -43],
            [14, 11, 8, 6.5, 5.5, 5],
          ),
          colors: [TIN],
          light: 0.98,
          painted: {
            ...tin,
            strokes: between(
              [-16, -10, -3, -8, 8, -10],
              [2, -38, 8, -33, 16, -32],
              3,
              (points) => line(points, 2.4, { strength: 0.6 }),
            ),
          },
        },
        {
          points: round(56, -40, 7.5),
          colors: [GOLD],
          light: 1.2,
          outer: 4,
          painted: { high: "#fff4b0", deep: "#8a3a2a" },
        },
      ],
    },
    drop: {
      on: "nose",
      at: [58, -29],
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
        "rest skid": lamps(EYES, "wide"),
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
    // What a wall does to it.
    dent: {
      on: "can",
      glass: [
        {
          points: [
            -40, -46, -26, -36, -33, -27, -21, -17, -31, -8, -46, -4, -52, -22,
          ],
          colors: ["#7a2a4a"],
          isSharp: true,
          light: 0.8,
          outer: 3.6,
          painted: {
            deep: COPPER_DEEP,
            high: COPPER_LIGHT,
            strokes: [
              line([-42, -40, -32, -34, -40, -26, -30, -18, -38, -10], 3, {
                paint: "light",
              }),
            ],
          },
        },
      ],
    },
  },
  poses: {
    idle: { pose: { dent: FLAT } },
    // It pumps itself up, and its nose goes back.
    windup: {
      pose: {
        dent: FLAT,
        can: { wide: 0.2, tall: -0.26, turn: -0.2, x: -4 },
        nose: { turn: -0.85, x: -10 },
        lever: { x: -4, turn: -0.75 },
        rag: { turn: 0.2, x: 6 },
        drop: { tall: 0.8, wide: 0.5 },
      },
      steps: 40,
      ease: creep,
    },
    strike: {
      pose: {
        dent: FLAT,
        can: { wide: -0.08, tall: 0.02, turn: 0.17, x: -3 },
        nose: { turn: 0.5, tall: -0.12 },
        lever: { x: 6, turn: 0.75 },
        rag: { turn: -0.6 },
        drop: { tall: -1, wide: -1 },
      },
      steps: 5,
      ease: overshoot,
    },
    // It has slipped too, and sits there.
    rest: {
      pose: {
        dent: FLAT,
        can: { turn: -0.34, y: 8, x: -4, wide: 0.05, tall: -0.08 },
        nose: { turn: 0.55 },
        farFoot: { turn: -0.9, x: 26, y: -2 },
        nearFoot: { turn: -0.9, x: 14, y: -2 },
        drop: { tall: -0.4, wide: -0.4 },
      },
      steps: 9,
      ease: overshoot,
    },
    // Off it goes, on its back, with both feet in the air.
    "rest skid": {
      pose: {
        dent: FLAT,
        can: { turn: -1.32, x: 30, y: -30, wide: -0.03 },
        nose: { turn: 0.65 },
        lever: { x: 14, y: 22, turn: -0.8 },
        rag: { turn: 1.0, x: 22, y: -4 },
        farFoot: { turn: -1.25, x: 50, y: -34 },
        nearFoot: { turn: -1.0, x: 26, y: -18 },
      },
      steps: 6,
    },
    // It has folded up against the wall, and its springs are showing.
    "rest dented": {
      pose: {
        can: { wide: -0.16, tall: -0.14, turn: -0.14, x: -8 },
        nose: { turn: 1.05, wide: -0.12 },
        lever: { x: 10, y: 8, turn: 0.6 },
        rag: { turn: 0.1, x: 8 },
        farFoot: { turn: 0.2, x: 6 },
        nearFoot: { turn: -0.25, x: -4 },
        drop: { tall: -0.4, wide: -0.4 },
      },
      steps: 5,
      ease: overshoot,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, walked }) {
    const step = Math.sin(walked / 7)
    const sway = Math.sin(time * 0.09)
    const isCalm = mood === "idle"
    /** Its nose is a dog of its own, and sniffs at whatever there is. */
    const sniffs = isCalm
      ? Math.max(0, Math.sin(time * 0.04)) ** 3 * Math.sin(time * 0.42)
      : 0
    const pump = mood === "windup" ? Math.sin(moodSteps * 0.45) : 0
    const isSliding = mood === "rest" && attack === "skid"
    const kick = isSliding ? Math.sin(time * 0.7) : 0
    // It wobbles until its head is clear again.
    const daze = mood === "rest" && !isSliding ? Math.sin(time * 0.14) : 0
    return {
      farFoot: { turn: (isCalm ? step * 0.55 : 0) + kick * 0.5 },
      nearFoot: { turn: (isCalm ? -step * 0.55 : 0) - kick * 0.5 },
      can: {
        turn: (isCalm ? step * 0.08 : 0) + kick * 0.05 + daze * 0.05,
        y: isCalm ? Math.abs(step) * -3 : 0,
        tall: sway * 0.02 + pump * 0.04,
        wide: isCalm ? -sway * 0.02 : 0,
      },
      nose: { turn: isCalm ? sway * 0.1 + sniffs * 0.12 : 0 },
      lever: { turn: pump * 0.3 + (isCalm ? step * 0.12 : 0) },
      drop: { tall: isCalm ? ((time % 90) / 90) * 0.7 - 0.4 : 0 },
    }
  },
  glow: { color: "#c0502a", floor: "#ff9a6a" },
  splinters: [COPPER, TIN, APRON, OIL, GOLD],
}
