import { line, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NO_LEAD } from "./pieces"

const BLUE = "#2f8ec4"
const BLUE_HIGH = "#b8f4f0"
const BLUE_DEEP = "#1c2a7a"
const INK = "#6a2ed0"
const INK_HIGH = "#c890ff"
const INK_DEEP = "#280c6a"
const QUILL = "#f8e2b0"
const NIGHT = "#140a34"
const BRASS = "#e8a43a"

const glass = { deep: BLUE_DEEP, high: BLUE_HIGH }
const ink = { deep: INK_DEEP, high: INK_HIGH }

const brass = { deep: "#7a2a4c", high: "#fff0a0" }

/** One of its lids, from the hinge out to the right, or to the left: its wings. */
const wing = (way: 1 | -1): Glass => {
  const turned = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value : value * way))
  return [
    {
      points: round(way * 42, -32, 9, 8),
      colors: [BRASS],
      light: 1.2,
      outer: 5,
      painted: brass,
    },
    {
      points: turned([
        -6, 5, 2, -12, 18, -25, 38, -29, 57, -19, 68, 1, 66, 8, 34, 10,
      ]),
      colors: [BRASS],
      light: 1.1,
      outer: 6,
      painted: {
        ...brass,
        round: 15,
        strokes: [
          line(turned([2, 2, 36, -2, 62, 1]), 3.4, { strength: 0.7 }),
          wash(turned([16, -14, 36, -19, 54, -11]), 8, 0.5, "light"),
        ],
      },
    },
  ]
}

/** Drops that have run over its rim, and never quite fall. */
const runs: Glass = [
  {
    points: [
      -38, -7, -18, -9, 6, -8, 28, -7, 30, 1, 24, 7, 17, 3, 8, 1, 3, 9, 2, 20,
      -4, 25, -10, 19, -10, 7, -16, 1, -28, 3, -38, 1,
    ],
    colors: [INK],
    light: 1.15,
    outer: 3.4,
    painted: {
      ...ink,
      round: 9,
      strokes: [line([-6, 5, -6, 18], 3, { paint: "#e8ccff", strength: 0.8 })],
    },
  },
]

const EYES = {
  at: [
    [1, -62],
    [33, -62],
  ],
  size: 10,
  color: "#ffc23a",
  high: "#fff8c0",
  dark: NIGHT,
} as const

/** A full pot of jam that is easily upset, and flies on its own two lids. */
export const sloshpot: FoeGlass = {
  scale: 0.72,
  trick: ["ink", "blob"],
  parts: {
    pot: { at: [0, -10], hops: 0.3 },
    farWing: {
      on: "pot",
      at: [40, -66],
      isBehind: true,
      late: 0.12,
      points: 0,
      glass: wing(1),
    },
    nearWing: {
      on: "pot",
      at: [-40, -66],
      isBehind: true,
      late: 0.12,
      points: Math.PI,
      glass: wing(-1),
    },
    blob: {
      on: "pot",
      at: [0, -88],
      late: 0.25,
      glass: [
        {
          points: [
            -32, 6, -40, -16, -24, -40, -4, -34, 10, -50, 32, -34, 42, -12, 32,
            6,
          ],
          colors: [INK],
          light: 1.1,
          outer: 6,
          painted: {
            ...ink,
            round: 20,
            strokes: [spot(round(20, -28, 5, 7), "#f0dcff")],
          },
        },
      ],
    },
    glass: {
      on: "pot",
      glass: [
        {
          points: [
            -32, -80, -47, -62, -59, -38, -56, -14, -36, 2, 2, 6, 40, 1, 57,
            -16, 59, -38, 48, -61, 31, -80,
          ],
          colors: [BLUE],
          outer: 6,
          painted: {
            ...glass,
            round: 22,
            relief: 0.8,
            hatch: 0.1,
            strokes: [
              wash([-49, -40, -42, -56, -30, -68], 9, 0.8, "#d8fff8"),
              wash([50, -20, 51, -36, 46, -50], 5, 0.5, "#8ae8ff"),
              // Marks that tell how much is left.
              ...[-52, -43, -34].map((y) =>
                line([44, y, 54, y + 1], 2.2, {
                  width: [2.2],
                  strength: 0.55,
                }),
              ),
            ],
          },
        },
      ],
    },
    ink: {
      on: "pot",
      at: [0, -23],
      late: 0.7,
      hangs: true,
      glass: [
        {
          points: [
            -52, -10, -28, -14, 0, -8, 28, -14, 52, -10, 50, 8, 37, 19, 0, 24,
            -37, 19, -50, 8,
          ],
          colors: [INK],
          light: 1.05,
          outer: 3.6,
          painted: {
            ...ink,
            round: 14,
            hatch: 0.1,
            strokes: [
              line([-44, -6, -28, -9, 0, -3, 28, -9, 44, -6], 3.6, {
                width: [2, 3.8, 2.4, 3.8, 2],
                paint: "#dcb4ff",
                strength: 0.85,
              }),
              ...[
                [-24, 8, 4],
                [-14, 16, 2.6],
                [28, 6, 3],
              ].map(([x = 0, y = 0, r = 0]) => spot(round(x, y, r), "#b07aff")),
            ],
          },
        },
      ],
    },
    rim: {
      on: "pot",
      at: [0, -82],
      glass: [
        {
          points: [
            -43, -9, 0, -11, 43, -9, 45, 0, 42, 8, 0, 10, -42, 8, -45, 0,
          ],
          colors: ["#2868b8"],
          outer: 6,
          painted: {
            ...glass,
            round: 9,
            strokes: [wash([-32, -3, 0, -5, 30, -3], 5, 0.6, "light")],
          },
        },
      ],
    },
    runs: { on: "pot", at: [-8, -76], late: 0.1, hops: 0.12, glass: runs },
    face: {
      on: "pot",
      looks: {
        idle: [
          {
            points: [
              6, -42, 14, -37, 25, -38, 33, -45, 30, -35, 20, -30, 9, -33,
            ],
            colors: [NIGHT],
            light: 0.5,
            outer: NO_LEAD,
            painted: {},
          },
        ],
        windup: [
          // Its lips are pressed together over all that ink.
          {
            points: [
              4, -40, 13, -45, 20, -41, 27, -45, 35, -40, 27, -34, 20, -36, 13,
              -34,
            ],
            colors: [NIGHT],
            light: 0.5,
            outer: NO_LEAD,
            painted: {},
          },
        ],
        strike: [
          disc(20, -34, 14, 15, NIGHT, { light: 0.5, outer: 2.4, painted: {} }),
          disc(20, -27, 9, 7, INK, {
            light: 1.3,
            outer: NO_LEAD,
            painted: ink,
          }),
        ],
        rest: [
          {
            points: [6, -31, 18, -39, 31, -31, 29, -27, 18, -33, 9, -27],
            colors: [NIGHT],
            light: 0.5,
            outer: NO_LEAD,
            painted: {},
          },
          // It hangs out its tongue.
          disc(25, -27, 5, 8, INK, { light: 1.2, outer: 2, painted: ink }),
        ],
        // Its mouth is a small round, as somebody blows through it.
        asleep: [
          disc(21, -35, 6, 5, NIGHT, { light: 0.5, outer: 2, painted: {} }),
        ],
      },
    },
    eyes: {
      on: "pot",
      looks: {
        idle: lamps(EYES, "calm"),
        windup: lamps(EYES, "angry", true),
        strike: lamps(EYES, "wide", true),
        rest: lamps(EYES, "tired"),
        asleep: lamps(EYES, "shut"),
      },
    },
  },
  poses: {
    idle: { pose: { blob: { tall: -0.72, wide: 0 } } },
    // It holds both lids up, and all that is in it rises out of its rim.
    windup: {
      pose: {
        pot: { wide: 0.05, tall: -0.08, turn: -0.1 },
        blob: { tall: 0.1, wide: 0.15 },
        nearWing: { turn: 1 },
        farWing: { turn: -1 },
        runs: { tall: 0.25 },
        ink: { y: -12, tall: 0.45 },
      },
      steps: 42,
      ease: creep,
    },
    // They clap down, and it is out.
    strike: {
      pose: {
        pot: { wide: -0.1, tall: 0.06, turn: 0.2 },
        blob: { tall: -0.8, wide: -0.3 },
        nearWing: { turn: -0.8 },
        farWing: { turn: 0.8 },
        runs: { tall: -0.2 },
        ink: { y: 4, tall: -0.2 },
      },
      steps: 4,
    },
    // There is nothing left in it, and its lids hardly hold it.
    rest: {
      pose: {
        pot: { wide: 0.05, tall: -0.08, turn: -0.08 },
        blob: { tall: -1, wide: -0.4 },
        nearWing: { turn: -0.45 },
        farWing: { turn: 0.45 },
        runs: { tall: 0.2 },
        ink: { y: 12, tall: -0.6, wide: -0.2 },
      },
      steps: 18,
      ease: overshoot,
    },
    // It has shut itself, and hangs there.
    asleep: {
      pose: {
        pot: { wide: 0.04, tall: -0.06, turn: 0.07 },
        blob: { tall: -1, wide: -0.4 },
        nearWing: { turn: -1 },
        farWing: { turn: 1 },
      },
      steps: 20,
      ease: overshoot,
    },
  },
  stirs({ foe: { mood, moodSteps, isAsleep }, time, ahead }) {
    const isWarning = mood === "windup"
    const isTired = mood === "rest"
    // Slow heavy strokes: it drops a little between two, and each lifts it again.
    const pace = isAsleep ? 0.05 : isTired ? 0.5 : 0.23
    const beat = Math.sin(time * pace)
    const wide = isWarning || mood === "strike" ? 0 : isTired ? 0.22 : 0.55
    const lift = Math.sin(time * pace + 1.1)
    const slosh = Math.sin(time * 0.11)
    const boil = isWarning ? Math.sin(moodSteps * 0.7) : 0
    return {
      all: { y: isAsleep || wide === 0 ? 0 : lift * (isTired ? 2 : 7) },
      pot: { turn: slosh * 0.05 + ahead * 0.03 + boil * 0.03 },
      nearWing: { turn: beat * wide + boil * 0.06 },
      farWing: { turn: -beat * wide - boil * 0.06 },
      ink: { turn: Math.sin(time * 0.11 - 1) * 0.1 + boil * 0.12 },
      runs: { tall: Math.sin(time * 0.06) * 0.12 },
      blob: { wide: boil * 0.06 + slosh * 0.03, tall: -boil * 0.08 },
    }
  },
  glow: { color: "#3a7ae0", floor: "#a880ff" },
  splinters: [BLUE, INK, BLUE_HIGH, BRASS, QUILL],
}
