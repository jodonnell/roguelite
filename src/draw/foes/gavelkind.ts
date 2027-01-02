import { alongLines, between, line, round, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { mouthAt } from "./pieces"

const WOOD = "#cc6c34"
const WOOD_LIGHT = "#ffc07a"
const WOOD_DEEP = "#7a2430"
const GOLD = "#f0b83a"
const ROBE = "#3a4cc8"
const ROBE_LIGHT = "#8ac0ff"
const ROBE_DEEP = "#24106a"
const WIG = "#f4e4c0"
const WIG_LIGHT = "#fffbe4"
const WIG_DEEP = "#9a6a9a"

const wood = { deep: WOOD_DEEP, high: WOOD_LIGHT }
const wool = { deep: WIG_DEEP, high: WIG_LIGHT }

const foot: Glass = [
  {
    points: [-12, 0, -13, -12, 5, -14, 18, -8, 20, 1],
    colors: ["#5a2c50"],
    painted: { high: "#c08ab0", deep: "#200a3a" },
  },
]

/** A row of curls down one side of its head, as judges have them. */
const curls: Glass = [0, 1, 2].map((i) => ({
  points: round(0, 6 + i * 17, 11 - i, 10),
  colors: [WIG],
  light: 1.1,
  outer: 3.6,
  painted: {
    ...wool,
    strokes: [
      line(
        [-6, 8 + i * 17, 0, 2 + i * 17, 5, 7 + i * 17, 0, 10 + i * 17],
        2.2,
        {
          strength: 0.6,
        },
      ),
    ],
  },
}))

const EYES = {
  at: [
    [3, -24],
    [33, -24],
  ],
  size: 10.5,
  color: "#ffc23a",
  high: "#fff8c0",
} as const

const mouth = mouthAt(20, -2)

/** A gavel that got tired of being held by others. */
export const gavelkind: FoeGlass = {
  scale: 0.6,
  parts: {
    farFoot: { at: [-20, 0], glass: foot },
    nearFoot: { at: [14, 0], glass: foot },
    robe: {
      at: [0, -8],
      hops: 0.2,
      glass: [
        {
          points: [
            -18, -66, -34, -34, -46, 2, -28, 8, -12, 0, 4, 8, 22, 0, 40, 8, 48,
            0, 34, -34, 20, -66,
          ],
          colors: [ROBE],
          light: 1.04,
          cut: alongLines([18, -70, 22, -36, 27, 14]),
          painted: {
            deep: ROBE_DEEP,
            high: ROBE_LIGHT,
            round: 26,
            hatch: 0.14,
            strokes: [
              ...between(
                [-14, -58, -26, -30, -36, 2],
                [14, -58, 14, -30, 12, 2],
                5,
                (points) => line(points, 3, { strength: 0.6 }),
              ),
              wash([-16, -60, 0, -56, 18, -60], 10, 0.5),
            ],
          },
        },
      ],
    },
    neck: {
      on: "robe",
      at: [2, -52],
      glass: [
        {
          points: [-10, 6, -9, -34, 10, -34, 11, 6],
          colors: [WOOD],
          painted: {
            ...wood,
            strokes: [
              line([-9, -14, 0, -11, 10, -14], 2.6, { width: [2.6] }),
              wash([-9, -28, 0, -26, 10, -28], 9, 0.5),
            ],
          },
        },
      ],
    },
    lace: {
      on: "robe",
      at: [6, -56],
      late: 0.4,
      hangs: true,
      glass: [
        {
          points: [-9, -8, 11, -8, 15, 10, 8, 20, 3, 14, -4, 22, -12, 10],
          colors: [WIG],
          light: 1.12,
          outer: 3.4,
          painted: {
            ...wool,
            strokes: [
              line([1, -6, 2, 4, 3, 13], 2.2, { strength: 0.7 }),
              line([-8, 9, -2, 12, 2, 8, 7, 12, 12, 9], 1.8, { strength: 0.5 }),
            ],
          },
        },
      ],
    },
    head: {
      on: "neck",
      at: [0, -30],
      nods: 0.18,
      glass: [
        {
          // A barrel on its side.
          points: [-50, -46, 50, -46, 58, -20, 50, 10, -50, 10, -58, -20],
          colors: [WOOD],
          light: 1.04,
          painted: {
            ...wood,
            round: 28,
            grain: 0,
            hatch: 0.1,
            strokes: [
              ...between(
                [-52, -36, 0, -39, 52, -36],
                [-50, 4, 0, 7, 50, 4],
                7,
                (points, i) =>
                  line(points, i % 2 ? 1.6 : 2.4, {
                    paint: WOOD_DEEP,
                    strength: 0.5,
                  }),
              ),
              // A knot, right where a cheek would be.
              line([-22, -14, -16, -20, -9, -14, -15, -9, -22, -14], 2, {
                strength: 0.55,
              }),
              wash([-50, -40, 0, -36, 50, -40], 9, 0.45),
            ],
          },
        },
        ...[-37, 47].map((x) => ({
          points: [
            x - 6,
            -49,
            x + 5,
            -49,
            x + 7,
            -18,
            x + 5,
            13,
            x - 6,
            13,
            x - 4,
            -18,
          ],
          colors: [GOLD],
          light: 1.15,
          outer: 4,
          painted: { high: "#fff4b0", deep: "#8a3a2a", grain: Math.PI / 2 },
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
        idle: mouth(7, 2.6),
        windup: mouth(6, 6),
        strike: mouth(14, 10),
        rest: mouth(8, 4),
      },
    },
    wig: {
      on: "head",
      at: [-2, -46],
      late: 0.12,
      hops: 0.5,
      glass: [
        {
          points: [
            -47, 10, -46, -8, -26, -20, 4, -23, 30, -18, 45, -4, 43, 8, 34, 4,
            22, 10, 8, 4, -8, 10, -22, 4, -34, 11,
          ],
          colors: [WIG],
          light: 1.1,
          painted: {
            ...wool,
            round: 14,
            strokes: [
              ...between(
                [-40, 4, -40, -8, -28, -15],
                [40, 4, 38, -6, 24, -13],
                7,
                (points) => line(points, 2.2, { strength: 0.5 }),
              ),
            ],
          },
        },
      ],
    },
    curls: {
      on: "wig",
      at: [-38, 6],
      late: 0.6,
      hangs: true,
      glass: curls,
    },
  },
  poses: {
    idle: { pose: {} },
    // It draws itself up to its full height, and leans back.
    windup: {
      pose: {
        robe: { tall: 0.05, turn: -0.12, wide: -0.05 },
        neck: { tall: 0.1, turn: -0.32 },
        head: { turn: -0.24 },
        wig: { turn: -0.08, y: -3 },
        nearFoot: { x: 10, turn: -0.3, y: -3 },
        farFoot: { x: -6 },
      },
      steps: 50,
      ease: creep,
    },
    // Down it comes: the whole of it is the handle.
    strike: {
      pose: {
        robe: { turn: 0.5, tall: -0.12, x: -6 },
        neck: { turn: 0.62, tall: 0.05 },
        head: { turn: 0.44 },
        nearFoot: { x: -8 },
        farFoot: { x: -12, turn: 0.3 },
      },
      steps: 5,
      ease: thump,
    },
    rest: {
      pose: {
        robe: { turn: 0.52, tall: -0.1, x: -6 },
        neck: { turn: 0.6, tall: 0.02 },
        head: { turn: 0.5 },
        wig: { x: 10, turn: 0.3 },
        nearFoot: { x: -8 },
        farFoot: { x: -12, turn: 0.2 },
      },
      steps: 8,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked }) {
    const sway = Math.sin(time * 0.05)
    const isCalm = mood === "idle"
    /** It is a judge, and never hurries. */
    const step = isCalm ? Math.sin(walked / 8) : 0
    const tuts = isCalm
      ? Math.max(0, Math.sin(time * 0.034)) ** 6 * Math.sin(time * 0.38)
      : 0
    /** It pulls and pulls, but its head doesn't come out. */
    const tug = mood === "rest" ? Math.sin(moodSteps * 0.34) : 0
    return {
      robe: {
        turn:
          (isCalm ? sway * 0.04 + step * 0.06 : 0) - Math.max(0, tug) * 0.06,
        wide: isCalm ? Math.sin(time * 0.075) * 0.025 : 0,
      },
      neck: {
        turn: isCalm ? sway * 0.05 - step * 0.05 : 0,
        tall: Math.max(0, tug) * 0.1 - Math.abs(step) * 0.05,
      },
      // It has always heard enough already.
      head: {
        turn: isCalm ? Math.sin(time * 0.05 + 1.2) * 0.09 + tuts * 0.1 : 0,
      },
      nearFoot: { turn: tug * 0.3 + step * 0.25, y: -Math.max(0, step) * 6 },
      farFoot: { turn: -step * 0.25, y: -Math.max(0, -step) * 6 },
    }
  },
  glow: { color: "#7a4ac0", floor: "#ffa85a" },
  splinters: [WOOD, ROBE, WIG, GOLD, WOOD_DEEP],
}
