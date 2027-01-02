import { along, between, line, ring, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const BRASS = "#e2a03a"
const BRASS_LIGHT = "#fff0a8"
const BRASS_DEEP = "#7c3440"
const SILK = "#3fa05a"
const SILK_LIGHT = "#d4f58a"
const SILK_DEEP = "#143c66"
const PLUM = "#8a3c98"
const PLUM_LIGHT = "#e8a0e0"
const PLUM_DEEP = "#3c1260"
const BULB = "#ffe48a"

const brass = { deep: BRASS_DEEP, high: BRASS_LIGHT }
const silk = { deep: SILK_DEEP, high: SILK_LIGHT }
const plum = { deep: PLUM_DEEP, high: PLUM_LIGHT }

/** A claw, as such lamps have. */
const foot: Glass = [
  {
    points: [-9, -14, 4, -20, 16, -12, 24, -4, 22, 2, -8, 2, -13, -5],
    colors: [BRASS],
    light: 1.05,
    outer: 4.6,
    painted: {
      ...brass,
      round: 9,
      strokes: [
        line([8, -7, 11, -3, 12, 1], 2.4, { strength: 0.8 }),
        line([15, -7, 18, -3, 19, 1], 2, { strength: 0.8 }),
      ],
    },
  },
]

const EYES = {
  at: [
    [-7, 23],
    [19, 23],
  ],
  size: 11.5,
  color: "#ffb42e",
  high: "#fff6c0",
} as const

const mouth = (points: readonly number[], width = 3.4): Glass => [
  {
    points: round(7, 24, 1, 1),
    colors: ["#1a1030"],
    light: 0.3,
    outer: 0,
    painted: {},
  },
  {
    points: limb(points, [width * 0.5, width, width * 0.5]),
    colors: ["#3a1430"],
    light: 0.5,
    outer: 0,
    painted: {},
  },
]

/** Its head is a bulb, lit or out. */
const bulb = (color: string, deep: string, high: string, light: number) => [
  {
    points: [
      -16, -4, -30, 13, -29, 35, -13, 50, 7, 54, 28, 48, 40, 31, 38, 11, 24, -4,
    ],
    colors: [color],
    light,
    outer: 4.6,
    painted: {
      deep,
      high,
      round: 18,
      strokes: [
        wash([-20, 4, 4, 8, 28, 4], 14, 0.55),
        // Bags under its eyes. It has been up since the first volume.
        line([-14, 34, -6, 38, 2, 35], 1.8, { strength: 0.5 }),
        line([12, 35, 19, 38, 26, 34], 1.8, { strength: 0.5 }),
      ],
    },
  },
]

/** A standard lamp that has bent over other people's books for too long. */
export const lumbago: FoeGlass = {
  scale: 0.6,
  parts: {
    cord: {
      at: [-24, -8],
      late: 0.7,

      points: Math.PI,
      glass: [
        {
          points: limb(
            [4, 0, -10, 4, -20, -4, -32, 2, -40, -2],
            [2.8, 2.8, 2.8, 2.8, 2.8],
          ),
          colors: [PLUM],
          outer: 3.4,
          painted: plum,
        },
        {
          points: [-40, -9, -54, -8, -57, 0, -54, 7, -40, 7],
          colors: [BRASS],
          light: 1.1,
          outer: 4,
          painted: { ...brass, round: 6 },
        },
      ],
    },
    farFoot: { at: [-26, 0], glass: foot },
    nearFoot: { at: [12, 0], glass: foot },
    pole: {
      at: [-6, -10],
      glass: [
        {
          points: limb([0, 4, 0, -30, 0, -66], [8.5, 6.5, 7.5]),
          colors: [BRASS],
          light: 1.05,
          outer: 5,
          painted: {
            ...brass,
            round: 7,
            strokes: [
              line([-7, -24, 0, -22, 7, -24], 2.4, { strength: 0.7 }),
              line([-7, -30, 0, -28, 7, -30], 2.4, { strength: 0.7 }),
            ],
          },
        },
        {
          points: round(0, 2, 24, 9),
          colors: [BRASS],
          light: 1.1,
          outer: 5,
          painted: { ...brass, round: 9 },
        },
      ],
    },
    // The hand that holds the small of its back.
    farArm: {
      on: "pole",
      at: [-2, -66],
      glass: [
        {
          points: limb([0, 0, -26, 8, -22, 34, -4, 34], [5, 5, 4.6, 6]),
          colors: [BRASS],
          light: 0.95,
          outer: 4.6,
          painted: { ...brass, round: 6 },
        },
      ],
    },
    back: {
      on: "pole",
      at: [0, -60],
      glass: [
        {
          points: limb([0, 6, -2, -24, 0, -54], [9, 7.5, 6.5]),
          colors: [BRASS],
          light: 1.05,
          outer: 5,
          painted: { ...brass, round: 7 },
        },
      ],
    },
    // A shawl against draughts, over the worst of it.
    shawl: {
      on: "back",
      at: [0, -6],
      late: 0.12,
      hops: 0.15,
      glass: [
        {
          points: [
            -8, -34, 8, -35, 18, -16, 25, 12, 14, 10, 8, 21, -2, 13, -12, 24,
            -18, 13, -30, 17, -24, -10,
          ],
          colors: [PLUM],
          light: 1.12,
          painted: {
            ...plum,
            round: 16,
            hatch: 0.12,
            strokes: [
              ...between(
                [-6, -30, -16, -8, -24, 12],
                [7, -30, 12, -8, 18, 8],
                4,
                (points) => line(points, 2.6, { strength: 0.6 }),
              ),
            ],
          },
        },
      ],
    },
    neck: { on: "back", at: [0, -50] },
    bulb: {
      on: "neck",
      at: [2, -2],
      looks: {
        idle: bulb(BULB, "#e89a4a", "#fffdf0", 1.6),
        windup: bulb("#ffd24a", "#e0602a", "#fffbe0", 1.6),
        strike: bulb("#5a4a9a", "#1c1048", "#a8a0f0", 0.9),
        rest: bulb("#6a5aa8", "#241254", "#b8b0f4", 0.95),
      },
    },
    mouth: {
      on: "bulb",
      looks: {
        idle: mouth([-2, 41, 7, 39, 16, 41]),
        windup: mouth([-4, 40, 7, 43, 18, 40], 4),
        strike: mouth([-3, 43, 7, 38, 17, 43], 7),
        rest: mouth([-2, 42, 7, 39, 15, 43]),
      },
    },
    eyes: {
      on: "bulb",
      blinks: true,
      looks: {
        idle: lamps(EYES, "tired"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "shut"),
        rest: lamps(EYES, "dazed"),
      },
    },
    shade: {
      on: "neck",
      at: [2, -12],
      late: 0.1,
      hops: 0.3,
      glass: [
        {
          points: [
            -18, -44, 16, -45, 38, -32, 60, -8, 70, 8, 36, 13, 2, 14, -34, 13,
            -68, 8, -58, -10, -38, -32,
          ],
          colors: [SILK],
          light: 1.12,
          cut: (x, y) => {
            const lean = x / (1 + Math.max(0, y + 46) * 0.024)
            return lean < -13 ? 0 : lean < 13 ? 1 : 2
          },
          painted: {
            ...silk,
            round: 24,
            hatch: 0.1,
            strokes: [
              // The light of its own head comes through the silk.
              wash([-44, 6, 0, 2, 46, 6], 22, 0.6, "#fff0a0"),
              ...between(
                [-30, -34, -44, -12, -56, 8],
                [28, -34, 44, -12, 58, 8],
                6,
                (points) =>
                  line(points, 2, { paint: SILK_DEEP, strength: 0.5 }),
              ),
            ],
          },
        },
        {
          points: round(-1, -46, 9, 6),
          colors: [BRASS],
          light: 1.2,
          outer: 4,
          painted: { ...brass, round: 5 },
        },
      ],
    },
    // Tassels: small panes, and here alone.
    fringe: {
      on: "shade",
      at: [1, 10],
      late: 0.25,
      hangs: true,
      glass: [
        ...along([-64, -1, 0, 4, 64, -1], 11, (x, y, _, i) => ({
          points: [
            x - 6,
            y - 4,
            x + 6,
            y - 4,
            x + 5,
            y + 9 + (i % 2) * 3,
            x,
            y + 15 + (i % 2) * 3,
            x - 5,
            y + 9 + (i % 2) * 3,
          ],
          colors: [i % 2 ? "#ffd458" : "#e8a040"],
          light: 1.2,
          outer: 3,
          painted: { ...brass, round: 4 },
        })),
      ],
    },
    // And it leans on a stick, which is a page turner.
    stick: {
      on: "back",
      at: [8, -4],
      glass: [
        {
          points: limb([0, 0, 18, 14, 33, 8], [5, 5, 5.6]),
          colors: [BRASS],
          light: 1.08,
          outer: 4.6,
          painted: { ...brass, round: 6 },
        },
      ],
    },
    cane: {
      on: "stick",
      at: [32, 6],
      glass: [
        {
          points: limb(
            [-10, -10, -2, -16, 5, -8, 4, 20, 3, 48],
            [4, 4.4, 4.4, 4, 3.4],
          ),
          colors: [PLUM],
          light: 1.1,
          outer: 4.4,
          painted: {
            ...plum,
            strokes: [spot(ring(3, 46, 4, 4), BRASS)],
          },
        },
      ],
    },
  },
  poses: {
    // Bent over, and looking up from down there.
    idle: {
      pose: {
        pole: { turn: -0.08 },
        back: { turn: 0.72 },
        neck: { turn: -0.52 },
        stick: { turn: -0.3 },
        cane: { turn: -0.3 },
      },
      steps: 22,
    },
    // Slowly, slowly, one bone after the other, it stands up straight.
    windup: {
      pose: {
        pole: { turn: -0.1, tall: 0.1 },
        back: { turn: -0.16, tall: 0.18 },
        neck: { turn: -0.12 },
        farArm: { turn: 0.1 },
        stick: { turn: -0.1, wide: -0.15 },
        cane: { turn: 0.1 },
      },
      steps: 112,
      ease: (part) => part ** 0.8,
    },
    // Crack.
    strike: {
      pose: {
        pole: { turn: -0.2, tall: -0.06 },
        back: { turn: 1.25, tall: -0.05 },
        neck: { turn: -0.8 },
        shade: { y: -12, turn: 0.12 },
        stick: { turn: -1.5 },
        cane: { turn: 0.6 },
        nearFoot: { x: 8 },
        farFoot: { x: -8 },
      },
      steps: 7,
      ease: overshoot,
    },
    rest: {
      pose: {
        pole: { turn: -0.2, tall: -0.06 },
        back: { turn: 1.35 },
        neck: { turn: -1.15 },
        shade: { turn: 0.16, y: -4 },
        stick: { turn: -0.9 },
        cane: { turn: -0.4 },
        nearFoot: { x: 6 },
        farFoot: { x: -8 },
      },
      steps: 14,
      ease: easeOut,
    },
  },
  stirs({
    foe: { mood, moodSteps },
    time,
    walked,
  }): ReturnType<NonNullable<FoeGlass["stirs"]>> {
    if (mood === "windup") {
      // Each bone is heard, and seen: it goes up by jerks.
      const jerk = Math.max(0, Math.sin(moodSteps * 0.33)) ** 6
      return { back: { turn: jerk * 0.07 }, shade: { y: -jerk * 3 } }
    }
    const step = Math.sin(walked * 0.09)
    const sway = Math.sin(time * 0.045)
    const ache = mood === "rest" ? Math.sin(moodSteps * 0.16) : 0
    return {
      nearFoot: { y: -Math.max(0, step) * 6, x: step * 5 },
      farFoot: { y: -Math.max(0, -step) * 6, x: -step * 5 },
      pole: { turn: mood === "idle" ? step * 0.03 : 0 },
      back: { turn: sway * 0.07 + ache * 0.05, tall: sway * 0.02 },
      neck: { turn: -sway * 0.09 - Math.abs(step) * 0.05 },
      shawl: {
        turn: mood === "idle" ? Math.sin(time * 0.045 - 0.7) * 0.08 : 0,
      },
      farArm: { turn: ache * 0.16 },
      cane: { turn: mood === "idle" ? -step * 0.2 - sway * 0.06 : ache * 0.1 },
    }
  },
  glow: { color: "#ffcf6a", floor: "#ffdc8a" },
  splinters: [SILK, SILK_LIGHT, BRASS, PLUM, BULB],
}
