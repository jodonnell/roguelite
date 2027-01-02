import { along, between, line, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NIGHT } from "./pieces"

const SHELL = "#f2d2a4"
const SHELL_LIGHT = "#fffbe4"
const SHELL_DEEP = "#8a5a9a"
const CHINA = "#3a6ae0"
const CHINA_LIGHT = "#c4e4ff"
const CHINA_DEEP = "#1e1666"
const CAPE = "#f08a2a"
const CAPE_LIGHT = "#ffe08a"
const CAPE_DEEP = "#8a2a5a"
const SILVER = "#b8c8f0"
const YOLK = "#ffb21e"

const china = { deep: CHINA_DEEP, high: CHINA_LIGHT } as const

/** Each landing has cracked it further, and in the end it shines out. */
const CRACKS = [
  [],
  [[8, -66, 0, -54, 9, -47, 2, -38]],
  [
    [8, -66, 0, -54, 9, -47, 2, -38],
    [0, -54, -12, -50, -17, -40, -27, -38],
  ],
  [
    [8, -66, 0, -54, 9, -47, 2, -38],
    [0, -54, -12, -50, -17, -40, -27, -38],
    [9, -47, 21, -52, 26, -44],
  ],
] as const

const shell = (cracks: number): Glass => [
  {
    points: [
      -34, 0, -36, -20, -29, -46, -15, -65, 0, -71, 15, -65, 29, -46, 36, -20,
      34, 0, 0, 8,
    ],
    colors: [SHELL],
    light: 1.1,
    painted: {
      deep: SHELL_DEEP,
      high: SHELL_LIGHT,
      round: 26,
      hatch: 0.08,
      strokes: [
        ...[
          [-24, -28, 2.6],
          [-17, -44, 1.9],
          [-28, -14, 2],
          [22, -50, 1.8],
          [-6, -61, 2.2],
        ].map(([x, y, r]) =>
          spot(round(x, y, r), "#b0703a", { strength: 0.55 }),
        ),
        ...CRACKS[cracks].flatMap((points) => [
          line(points, 5.5, { width: [4, 6, 4] }),
          line(points, 2.6, { paint: "#ffd84a", width: [1.6, 3, 1.6] }),
        ]),
      ],
    },
  },
]

/** A shell for each mood, and for how far it is cracked. */
const shells = Object.fromEntries(
  ["idle", "windup", "strike", "rest"].flatMap((mood) =>
    CRACKS.map((_, i) => [i > 0 ? `${mood} ${i}` : mood, shell(i)]),
  ),
)

const eyesIn = (look: Look, isRaging = false): Glass =>
  lamps(
    {
      at: [
        [-11, 0],
        [14, -1],
      ],
      size: 9.5,
      color: "#ffb42e",
      high: "#fff2b0",
    },
    look,
    isRaging,
  )

const mouth = (a: number, b: number): Glass => [
  disc(0, 0, a, b, NIGHT, { light: 0.4, outer: 2.4, painted: {} }),
]

/** How far each part is off its pose. */
type Stir = Record<
  string,
  Partial<Record<"x" | "y" | "turn" | "wide" | "tall", number>>
>

/** An egg in its cup, with a napkin for a cape and a spoon for a sword. */
export const yolkel: FoeGlass = {
  parts: {
    cape: {
      at: [-20, -58],
      late: 0.55,
      points: Math.PI * 0.75,
      glass: [
        {
          points: [
            10, -8, -4, -6, -20, 14, -34, 40, -20, 36, -14, 44, -4, 34, 10, 38,
            14, 10,
          ],
          colors: [CAPE],
          light: 1.15,
          outer: 4.5,
          painted: {
            deep: CAPE_DEEP,
            high: CAPE_LIGHT,
            strokes: [
              // It is a tea towel, if one looks closely.
              ...between([-6, 0, -26, 38], [10, 0, 6, 36], 3, (points) =>
                line(points, 3, {
                  paint: "#fff0c0",
                  width: [3],
                  strength: 0.7,
                }),
              ),
              line([-22, 22, -6, 26, 12, 24], 3, {
                paint: "#fff0c0",
                width: [3],
                strength: 0.7,
              }),
            ],
          },
        },
      ],
    },
    foot: {
      glass: [
        {
          points: [
            -30, 1, -28, -8, -10, -14, -7, -32, 7, -32, 10, -14, 28, -8, 30, 1,
          ],
          colors: [CHINA],
          painted: {
            ...china,
            round: 10,
            strokes: [
              line([-26, -5, 0, -8, 26, -5], 3, {
                paint: "#eef4ff",
                width: [3],
                strength: 0.85,
              }),
            ],
          },
        },
      ],
    },
    /** What is in it, that nobody sees until the end. */
    inside: {
      on: "foot",
      at: [0, -58],
      glass: [
        {
          points: [-30, 4, -22, -8, 0, -11, 22, -8, 30, 4, 14, 11, -14, 11],
          colors: ["#fff6e0"],
          light: 1.2,
          outer: 3.6,
          painted: { deep: "#b8a0d0", high: "#ffffff" },
        },
        disc(0, -2, 13, 9, YOLK, {
          light: 1.5,
          outer: 3,
          painted: { deep: "#e0601a", high: "#fff0a0" },
        }),
      ],
    },
    egg: { on: "foot", at: [0, -60], late: 0.1, looks: shells },
    eyes: {
      on: "egg",
      at: [6, -33],
      blinks: true,
      looks: {
        idle: eyesIn("wide"),
        windup: eyesIn("angry", true),
        strike: eyesIn("wide", true),
        rest: eyesIn("dazed"),
      },
    },
    mouth: {
      on: "egg",
      at: [8, -15],
      looks: {
        idle: mouth(5, 3),
        windup: mouth(9, 3),
        strike: mouth(8, 8),
        rest: mouth(5, 6),
      },
    },
    cup: {
      on: "foot",
      at: [0, -30],
      glass: [
        {
          points: [
            -39, -40, -37, -20, -24, -4, 0, 2, 24, -4, 37, -20, 39, -40, 0, -34,
          ],
          colors: [CHINA],
          light: 1.08,
          painted: {
            ...china,
            round: 20,
            strokes: [
              line([-36, -31, 0, -25, 36, -31], 4, {
                paint: "#eef4ff",
                width: [4],
                strength: 0.9,
              }),
              ...along([-30, -18, -14, -11, 14, -11, 30, -18], 5, (x, y) =>
                spot(round(x, y, 3.2, 3.8), "#eef4ff", {
                  strength: 0.85,
                }),
              ),
            ],
          },
        },
      ],
    },
    knot: {
      on: "cup",
      at: [-30, -40],
      glass: [
        disc(0, 0, 8, 7, CAPE, {
          outer: 4,
          painted: { deep: CAPE_DEEP, high: CAPE_LIGHT },
        }),
      ],
    },
    // It has no hand to hold it, and hasn't noticed.
    spoon: {
      on: "cup",
      at: [-20, -26],
      late: 0.2,
      isBehind: true,
      glass: [
        {
          points: [-4.5, 14, -4, -26, 4, -26, 4.5, 14],
          colors: [SILVER],
          isSharp: true,
          outer: 4,
          painted: { deep: "#4a4a9a", high: "#ffffff" },
        },
        {
          points: round(0, -38, 10, 15),
          colors: [SILVER],
          light: 1.2,
          outer: 4.5,
          painted: {
            deep: "#4a4a9a",
            high: "#ffffff",
            round: 9,
            strokes: [wash([-2, -44, -3, -34], 7, 0.5)],
          },
        },
      ],
    },
  },
  poses: {
    idle: { pose: { spoon: { turn: -0.68, y: -2 } } },
    // It goes down into its cup until only its eyes look out, and the spoon goes back.
    windup: {
      pose: {
        all: { tall: -0.12, wide: 0.07 },
        egg: { y: 17, turn: -0.2, tall: -0.04 },
        spoon: { turn: -1.15, x: 11, y: 8 },
        cape: { turn: 0.3 },
      },
      steps: 24,
      ease: creep,
    },
    strike: {
      pose: {
        all: { tall: 0.04, wide: -0.04, turn: 0.06 },
        egg: { y: -5, turn: 0.06 },
        spoon: { turn: -0.5, y: -8 },
      },
      steps: 5,
      ease: overshoot,
    },
    // Heroes make this look easy.
    rest: {
      pose: {
        all: { tall: -0.06, wide: 0.05 },
        egg: { x: -2, y: 6, turn: 0.14 },
        spoon: { turn: -1.15, y: 6 },
        cape: { turn: -0.6 },
      },
      steps: 9,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked, down }): Stir {
    const rock = Math.sin(walked / 9)
    const breath = Math.sin(time * 0.08)
    /** It rolls from side to side in its cup, and now and then salutes itself. */
    const rolls = Math.sin(time * 0.055)
    const salute = Math.max(0, Math.sin(time * 0.031)) ** 10
    if (mood === "windup") {
      const eager = Math.sin(moodSteps * 1.1) * 0.03
      return { egg: { turn: eager }, spoon: { turn: eager * 2 } }
    }
    if (mood === "strike") {
      // It is halfway out of its cup at the top, and is not told.
      return { egg: { y: Math.min(0, -6 + Math.abs(down) * 0.5) } }
    }
    if (mood === "rest")
      return { egg: { turn: Math.sin(moodSteps * 0.14) * 0.16 } }
    return {
      all: { turn: rock * 0.09, y: -Math.abs(rock) * 3 },
      egg: {
        turn: -rock * 0.06 + rolls * 0.09,
        x: rolls * 2.5,
        y: -Math.abs(rock) * 3 + breath * 1.5,
        tall: breath * 0.02,
      },
      spoon: { turn: breath * 0.1 + salute * 0.9, y: -salute * 4 },
      cape: { turn: Math.sin(time * 0.11) * 0.16 },
    }
  },
  glow: { color: "#7a8ae8", floor: "#ffd88a" },
  splinters: [SHELL, SHELL_LIGHT, CHINA, CAPE, YOLK],
}
