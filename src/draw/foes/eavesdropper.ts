import type { Foe } from "@/src/sim/foes/foe"
import {
  GETS_UP,
  IS_FULL,
  LANDS,
  LETS_GO,
  LISTENS_AT,
  SHUTS_EARS_AT,
  STARTS,
} from "@/src/sim/foes/eavesdropper"
import { along, between, line, round, type Stroke, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeIn, easeOut, overshoot } from "../pose"
import { winceOf } from "./flinch"
import { eavesdropperStirs, gulps } from "./eavesdropperStirs"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NO_LEAD } from "./pieces"

const FUR = "#b45e1c"
const FUR_LIGHT = "#ffbe62"
const FUR_DEEP = "#54141e"
const ROSE = "#e07ab0"
const ROSE_DEEP = "#742a7c"
const MASK = "#e2a878"
const WING = "#5840b8"
const LINEN = "#f0e0c4"
const LINEN_DEEP = "#8a6a9a"
const BRASS = "#eaa632"
const BRASS_DEEP = "#7a3440"
const NIGHT = "#150a2c"
const TONGUE = "#d86a9a"

const fur = { deep: FUR_DEEP, high: FUR_LIGHT }
const rose = { deep: ROSE_DEEP, high: "#ffc8b8" }
const brass = { deep: BRASS_DEEP, high: "#fff2a4", grain: 0 }
const linen = { deep: LINEN_DEEP, high: "#fffbe4" }

/** The same on the left side, if `way` is -1. */
const sided = (way: 1 | -1, points: readonly number[]) =>
  points.map((value, i) => (i % 2 ? value : value * way))

/** Short hairs that go down along its belly. */
const tufts = (points: readonly number[], count: number): Stroke[] =>
  along(points, count, (x, y, way, i) =>
    line(
      [
        x,
        y,
        x + Math.sin(way) * 3,
        y + 7,
        x + Math.sin(way) * 2 + (i % 2 ? 4 : -4),
        y + 14,
      ],
      3,
      { strength: 0.55 },
    ),
  )

/** It hears a pin drop two towers away, and what the pin said. It stands up from 0, 0. */
const ear = (way: 1 | -1): Glass => [
  {
    points: sided(
      way,
      [
        -12, 12, -28, -16, -36, -48, -29, -80, -2, -92, 28, -84, 42, -52, 34,
        -16, 13, 12,
      ],
    ),
    colors: [FUR],
    light: 1.28,
    outer: 6,
    painted: { ...fur, round: 18 },
  },
  {
    points: sided(
      way,
      [
        -4, 2, -17, -20, -23, -48, -18, -76, 2, -84, 21, -78, 31, -50, 24, -20,
        9, 2,
      ],
    ),
    colors: [ROSE],
    light: 1.2,
    outer: 3.4,
    painted: {
      ...rose,
      round: 15,
      strokes: [
        wash(sided(way, [2, -4, 4, -30]), 22, 0.6),
        // The folds that catch every word.
        ...between(
          sided(way, [0, -2, -15, -34, -9, -78]),
          sided(way, [5, -2, 22, -34, 15, -78]),
          4,
          (points) => line(points, 3.4, { strength: 0.55 }),
        ),
        line(sided(way, [25, -28, 27, -52, 20, -74]), 4, { paint: "light" }),
      ],
    },
  },
]
/** And it goes on from there to its tip, which is the last to come along. */
const earTip = (way: 1 | -1): Glass => [
  {
    points: sided(
      way,
      [-30, 2, -24, -18, -7, -44, 8, -58, 17, -40, 28, -14, 28, 4, 0, 15],
    ),
    colors: [FUR],
    light: 1.28,
    outer: 6,
    painted: { ...fur, round: 14 },
  },
  {
    points: sided(
      way,
      [-21, 12, -18, -8, -4, -32, 7, -43, 14, -30, 21, -10, 23, 12, 2, 18],
    ),
    colors: [ROSE],
    light: 1.25,
    outer: 3.2,
    painted: {
      ...rose,
      round: 10,
      strokes: [line(sided(way, [0, 4, 0, -14, 6, -34]), 3, { strength: 0.5 })],
    },
  },
]

/** The back of one, folded down over the side of its head so that it hears nothing. */
const flap = (way: 1 | -1, x: number): Glass => {
  const on = (points: readonly number[]) =>
    sided(way, points).map((value, i) => (i % 2 ? value : value + x))
  return [
    {
      points: on([
        -22, -10, -4, -20, 16, -12, 27, 14, 27, 46, 14, 76, 0, 92, -10, 74, -22,
        46, -27, 16,
      ]),
      colors: [FUR],
      light: 1.36,
      outer: 6,
      painted: {
        ...fur,
        round: 20,
        strokes: [
          ...between(
            on([-6, -8, -14, 24, -3, 76]),
            on([6, -8, 16, 24, 3, 76]),
            3,
            (points) => line(points, 3, { strength: 0.55 }),
          ),
          line(on([14, -2, 21, 20, 18, 46]), 4, { paint: "light" }),
        ],
      },
    },
  ]
}

const claw = (points: readonly number[], wide: readonly number[]): Glass => [
  {
    points: limb([...points], [...wide]),
    colors: [FUR],
    light: 1.28,
    outer: 5,
    painted: { ...fur, round: 8 },
  },
]
const feet = [-15, 15].flatMap((x) =>
  claw([x, 0, x + 4, 13, x + 20, 17], [9, 9, 8]),
)

/** Three fingers around something, with the middle of it at 0, 0. */
const fingers = (way: 1 | -1): Shape[] =>
  [-9, 0, 9].map((y) => ({
    points: round(way * (y === 0 ? 3 : 1), y, 12, 6),
    colors: [FUR],
    light: 1.4,
    outer: 3.4,
    painted: { ...fur, round: 6 },
  }))

/** The arm that it hangs by, from its shoulder at 0, 0 up to the rope. */
const grip: Glass = [
  ...claw([0, 4, 0, -30, 7, -68, 16, -104], [13, 10, 8, 9]),
  ...fingers(1).map((one) => ({
    ...one,
    points: one.points.map((value, i) => value + (i % 2 ? -106 : 16)),
  })),
]

/** The one that holds its horn, with a cuff of lace, from the horn down to its elbow. */
const paw: Glass = [
  ...claw([0, 4, -4, 20, -14, 40, -26, 50], [9, 9, 10, 9]),
  {
    points: [-12, 13, 4, 18, 13, 17, 11, 27, 3, 24, -3, 29, -9, 22, -17, 22],
    colors: [LINEN],
    light: 1.25,
    outer: 3.4,
    painted: { ...linen, round: 5 },
  },
  ...fingers(1),
]

/** Each of these slides out of the one before it. */
const pipe = (wide: number, long: number): Glass => [
  {
    points: limb([-3, 0, long / 2, 0, long, 0], [wide, wide, wide + 1.5]),
    colors: [BRASS],
    light: 1.2,
    outer: 4.6,
    painted: {
      ...brass,
      round: wide,
      strokes: [
        line([long - 5, -wide, long - 4, 0, long - 5, wide], 3, { width: [3] }),
      ],
    },
  },
]
/** It points to the right, with its narrow end at 0, 0. */
const bell: Glass = [
  {
    points: [
      -2, -9, 14, -11, 30, -22, 40, -34, 50, -37, 50, 37, 40, 34, 30, 22, 14,
      11, -2, 9,
    ],
    colors: [BRASS],
    light: 1.2,
    outer: 5.5,
    painted: {
      ...brass,
      round: 17,
      strokes: [
        line([5, -10, 7, 0, 5, 10], 3, { width: [3] }),
        ...between(
          [12, -5, 30, -14, 43, -28],
          [12, 5, 30, 14, 43, 28],
          5,
          (on) => line(on, 2.6, { strength: 0.55 }),
        ),
        line([16, -8, 30, -17, 41, -30], 3.4, { paint: "light" }),
      ],
    },
  },
  {
    points: [47, -35, 55, -19, 58, 0, 55, 19, 47, 35, 42, 18, 40, 0, 42, -18],
    colors: [NIGHT],
    light: 0.5,
    outer: 4,
    painted: {},
  },
]
/** What it is about to shout shines up its horn. */
const hornLight: Glass = [
  {
    points: round(0, 0, 9, 29),
    colors: ["#ffd45a"],
    light: 1.9,
    outer: NO_LEAD,
    painted: { deep: "#f09a2a", high: "#fffbe0", round: 9 },
  },
]
/** One ring of its shout, as it leaves the horn: this far from it, and this high. */
const ringOf = (x: number, high: number, thick: number): Shape => ({
  points: [
    x - thick * 0.6,
    -high,
    x + high * 0.3,
    -high * 0.5,
    x + high * 0.42,
    0,
    x + high * 0.3,
    high * 0.5,
    x - thick * 0.6,
    high,
    x + high * 0.3 - thick,
    high * 0.46,
    x + high * 0.42 - thick * 1.5,
    0,
    x + high * 0.3 - thick,
    -high * 0.46,
  ],
  colors: ["#ffc63c"],
  light: 1.5,
  outer: 3.4,
  painted: { ...brass, round: 7 },
})
/** For a moment the horn is as long as its shout. */
const smear: Glass = [ringOf(0, 26, 11), ringOf(15, 32, 12), ringOf(32, 38, 14)]

/** It has folded them around itself, like somebody who was never here. */
const wing = (way: 1 | -1): Glass => [
  {
    points: sided(
      way,
      [
        -8, -10, 14, -14, 32, 8, 40, 44, 34, 82, 25, 64, 14, 86, 5, 66, -8, 72,
        -14, 30,
      ],
    ),
    colors: [WING],
    light: 1.3,
    outer: 5.5,
    painted: {
      deep: "#1e0c50",
      high: "#d09aff",
      round: 16,
      strokes: [
        line(sided(way, [6, -8, 25, 24, 33, 74]), 3.2, { strength: 0.7 }),
        line(sided(way, [1, -6, 12, 28, 14, 78]), 3.2, { strength: 0.7 }),
        line(sided(way, [-4, -2, 0, 30, -4, 62]), 2.6, { strength: 0.6 }),
        line(sided(way, [18, -6, 33, 18, 36, 46]), 4, { paint: "#b48aff" }),
      ],
    },
  },
]

/** A belly that holds a whole evening of news. */
const trunk: Glass = [
  {
    points: [
      0, -44, 26, -38, 40, -16, 46, 10, 38, 34, 18, 45, -14, 45, -36, 34, -45,
      10, -40, -16, -26, -38,
    ],
    colors: [FUR],
    light: 1.32,
    outer: 6,
    painted: {
      ...fur,
      round: 36,
      hatch: 0.12,
      strokes: [
        ...tufts([-38, -12, -38, 12, -26, 26], 4),
        // It is softer than what it says.
        wash([-6, 30, 10, 28, 24, 20], 24, 0.6, "#ffcc7a"),
        ...tufts([-14, 4, 6, 10, 28, 2], 4),
        ...tufts([-10, 20, 8, 26, 24, 20], 3),
        wash([-26, -32, 0, -28, 28, -32], 16, 0.55),
      ],
    },
  },
]

const head: Glass = [
  {
    points: [
      0, -42, 26, -36, 44, -16, 46, 6, 34, 24, 8, 32, -20, 28, -40, 12, -44,
      -10, -30, -33,
    ],
    colors: [FUR],
    light: 1.32,
    outer: 6,
    painted: {
      ...fur,
      round: 24,
      strokes: tufts([-40, -10, -36, 4, -24, 12], 3),
    },
  },
  {
    // A pale face, like that of an owl: all that it hears ends up here.
    points: [
      7, -26, 24, -32, 43, -22, 46, 0, 35, 20, 10, 28, -17, 20, -31, 2, -29,
      -20, -10, -32,
    ],
    colors: [MASK],
    light: 1.28,
    outer: 2.8,
    painted: {
      deep: "#9a3c5c",
      high: "#ffe6b0",
      round: 15,
      strokes: [
        wash([-20, 14, 8, 22, 36, 12], 9, 0.35),
        // It has raised its brows at everybody for so long that they stayed up.
        line([-22, -24, -12, -29, -2, -24], 3.4, { strength: 0.8 }),
        line([16, -24, 27, -29, 37, -22], 3.4, { strength: 0.8 }),
      ],
    },
  },
]

/** For respectability. */
const bonnet: Glass = [
  {
    points: [
      -44, 10, -38, -10, -22, -25, 2, -30, 28, -24, 43, -8, 48, 10, 38, 5, 28,
      12, 17, 5, 6, 12, -5, 5, -16, 12, -26, 5, -36, 13,
    ],
    colors: [LINEN],
    light: 1.25,
    outer: 5,
    painted: {
      ...linen,
      round: 14,
      strokes: [
        ...between(
          [0, -25, -18, -16, -34, 6],
          [3, -25, 22, -16, 38, 5],
          6,
          (points) => line(points, 2.8, { strength: 0.5 }),
        ),
        line([-37, 0, -14, -6, 14, -7, 41, -1], 5, { paint: "#9a5ae0" }),
      ],
    },
  },
]
/** Its ribbon is tied under the chin, and says how fast all of it moves. */
const bow: Glass = [
  ...([-1, 1] as const).map((way) => ({
    points: sided(way, [2, 0, 9, 14, 8, 30, 19, 26, 22, 32, 20, 14, 8, -2]),
    colors: ["#9a5ae0"],
    light: 1.3,
    outer: 3.6,
    painted: { deep: "#3c1a90", high: "#e6c0ff", round: 6 },
  })),
  ...([-1, 1] as const).map((way) => ({
    points: sided(way, [0, 0, 12, -11, 25, -9, 26, 6, 12, 7]),
    colors: ["#9a5ae0"],
    light: 1.35,
    outer: 3.6,
    painted: { deep: "#3c1a90", high: "#e6c0ff", round: 7 },
  })),
  disc(0, -1, 5.5, 6, "#b070f0", { light: 1.4, outer: 3 }),
]

/** It is as good as blind, and has never said so. */
const EYES = {
  at: [
    [-10, -7],
    [26, -7],
  ],
  size: [13.5, 12.5],
  color: "#ffc83a",
  high: "#fffac8",
  dark: NIGHT,
} as const
const eyes = (look: Look) => lamps(EYES, look)
/** Shut for joy, or in its sleep: two lashes. */
const lashes = (way: 1 | -1): Glass =>
  EYES.at.map(([x, y]) => ({
    points: [-14, 3, -7, -4, 0, -6, 7, -4, 14, 3, 7, 1, 0, -1, -7, 1].map(
      (by, i) => (i % 2 ? y - by * way : x + by),
    ),
    colors: [NIGHT],
    light: 0.4,
    outer: 1.6,
    painted: {},
  }))

const mouth = (a: number, b: number, hasTongue = false): Glass => [
  {
    points: round(9, 14, a, b),
    colors: [NIGHT],
    light: 0.5,
    outer: 2.8,
    painted: {},
  },
  ...(hasTongue
    ? [
        disc(8, 14 + b * 0.45, a * 0.66, b * 0.46, TONGUE, {
          light: 1.25,
          outer: NO_LEAD,
          painted: rose,
        }),
      ]
    : []),
]
/** Pressed together, as of one who has said nothing at all. */
const lips: Glass = [
  {
    points: [-7, 9, 9, 15, 28, 7, 27, 12, 9, 20, -5, 15],
    colors: [NIGHT],
    light: 0.5,
    outer: 1.4,
    painted: {},
  },
]
const cheeks: Glass = [-15, 33].map((x) =>
  disc(x, 0, 15, 14, "#f09a8a", {
    light: 1.3,
    outer: 3.2,
    painted: { deep: "#a8406a", high: "#ffe2b8", round: 12 },
  }),
)
const tongue: Glass = [
  {
    points: [-7, -2, 0, -4, 7, -2, 9, 12, 7, 24, 0, 28, -6, 24, -9, 12],
    colors: [TONGUE],
    light: 1.25,
    outer: 3.2,
    painted: {
      ...rose,
      round: 8,
      strokes: [line([0, 0, 1, 10, 0, 19], 2.6, { strength: 0.6 })],
    },
  },
]

/** What its face says now, for its eyes and its mouth. */
type Face =
  | "idle"
  | "starts"
  | "gathers"
  | "shut"
  | "shouts"
  | "spent"
  | "listens"
  | "dazed"
  | "asleep"
  | "stung"
const faceOf = (foe: Foe): Face => {
  const { mood, moodSteps, attack, isAsleep } = foe
  if (isAsleep) return "asleep"
  if (mood === "windup") {
    if (moodSteps < STARTS + 3) return "starts"
    return moodSteps < SHUTS_EARS_AT ? "gathers" : "shut"
  }
  if (mood === "strike") return "shouts"
  if (winceOf(foe)) return "stung"
  if (mood === "idle") return "idle"
  if (attack !== "startled") return moodSteps < LISTENS_AT ? "spent" : "listens"
  if (moodSteps < LANDS) return "starts"
  return moodSteps < GETS_UP ? "dazed" : "listens"
}

/** Some of them have the same eyes, and others the same mouth. */
const EYED: Readonly<Record<Face, string>> = {
  idle: "idle",
  starts: "starts",
  gathers: "gathers",
  shut: "shut",
  shouts: "shut",
  spent: "spent",
  listens: "listens",
  dazed: "dazed",
  asleep: "asleep",
  stung: "shut",
}
const MOUTHED: Readonly<Record<Face, string>> = {
  idle: "smiles",
  starts: "round",
  gathers: "small",
  shut: "small",
  shouts: "shouts",
  spent: "slack",
  listens: "small",
  dazed: "slack",
  asleep: "small",
  stung: "slack",
}

/** Its ears are folded over its head now, and no longer behind it. */
const isDeaf = ({ mood, moodSteps }: Foe) =>
  (mood === "windup" && moodSteps > SHUTS_EARS_AT + 3) ||
  (mood === "strike" && moodSteps === 0)
const ears = (glass: Glass) => ({
  looks: { idle: glass },
  wears: (foe: Foe) => (isDeaf(foe) ? undefined : "idle"),
})
const flaps = (glass: Glass) => ({
  looks: { idle: glass },
  wears: (foe: Foe) => (isDeaf(foe) ? "idle" : undefined),
})

/** A horn that is pushed together, and its narrow end is in its ear. */
const LISTENS = {
  horn: { x: 10, y: -46, turn: -0.42 },
  tube: {},
  bell: {},
  paw: { turn: -0.75 },
  hornLight: { wide: -1, tall: -1 },
  cheeks: { wide: -0.96, tall: -0.96 },
} as const
/** And one that is as long as it gets, at its mouth. */
const SHOUTS = {
  horn: {},
  tube: { x: 16 },
  bell: { x: 17 },
  paw: { turn: 0.5 },
} as const

/** It says it is only here for the view. Its horn is for listening, and for telling. */
export const eavesdropper: FoeGlass = {
  scale: 0.83,
  tells: true,
  // Only who has fallen down stands on the floor, and who has just got up from it.
  hovers: ({ mood, moodSteps, attack }) =>
    attack !== "startled" && (mood !== "idle" || moodSteps > 40),
  parts: {
    // All of it hangs from its paw on the rope.
    hang: { at: [0, -192] },
    grip: {
      on: "hang",
      at: [-16, 106],
      isBehind: true,
      glass: grip,
    },
    feet: { on: "hang", at: [0, 176], late: 0.4, hangs: true, glass: feet },
    farWing: {
      on: "hang",
      at: [30, 110],
      late: 0.35,
      points: 1.4,
      glass: wing(1),
    },
    nearWing: {
      on: "hang",
      at: [-32, 110],
      late: 0.35,
      points: 1.7,
      glass: wing(-1),
    },
    trunk: { on: "hang", at: [0, 138], hops: 0.2, glass: trunk },
    head: { on: "hang", at: [2, 92], late: 0.08, hops: 0.25, glass: head },
    farEar: {
      on: "head",
      at: [28, -24],
      isBehind: true,
      late: 0.25,
      ...ears(ear(1)),
    },
    farTip: { on: "farEar", at: [2, -78], late: 0.6, ...ears(earTip(1)) },
    nearEar: {
      on: "head",
      at: [-27, -24],
      isBehind: true,
      late: 0.28,
      ...ears(ear(-1)),
    },
    nearTip: { on: "nearEar", at: [-2, -78], late: 0.65, ...ears(earTip(-1)) },
    bow: { on: "head", at: [4, 33], late: 0.4, hangs: true, glass: bow },
    bonnet: { on: "head", at: [0, -28], late: 0.1, hops: 0.3, glass: bonnet },
    face: {
      on: "head",
      blinks: true,
      wears: (foe) => EYED[faceOf(foe)],
      looks: {
        idle: eyes("sly"),
        starts: eyes("wide"),
        gathers: eyes("angry"),
        shut: eyes("shut"),
        spent: eyes("tired"),
        listens: eyes("calm"),
        dazed: eyes("dazed"),
        asleep: lashes(1),
      },
    },
    cheeks: {
      on: "head",
      at: [0, 12],
      wears: ({ mood }) =>
        mood === "windup" || mood === "strike" ? "idle" : undefined,
      looks: { idle: cheeks },
    },
    mouth: {
      on: "head",
      wears: (foe) => MOUTHED[faceOf(foe)],
      looks: {
        smiles: lips,
        small: mouth(6, 5),
        round: mouth(8, 9),
        slack: mouth(13, 9),
        shouts: mouth(19, 15, true),
      },
    },
    tongue: {
      on: "head",
      at: [14, 17],
      late: 0.5,
      hangs: true,
      wears: (foe) => {
        const face = faceOf(foe)
        return face === "spent" || face === "dazed" ? "idle" : undefined
      },
      looks: { idle: tongue },
    },
    flaps: {
      on: "head",
      at: [2, -22],
      ...flaps([...flap(1, 38), ...flap(-1, -38)]),
    },
    horn: { on: "head", at: [24, 15], glass: pipe(6, 34) },
    tube: { on: "horn", at: [10, 0], glass: pipe(8.5, 34) },
    bell: { on: "tube", at: [14, 0], glass: bell },
    // As it lets go, for a moment its horn is as long as its shout.
    hornLight: {
      on: "bell",
      at: [48, 0],
      light: "#ffd45a",
      isLost: true,
      wears: ({ mood, moodSteps }) =>
        mood === "strike" && moodSteps > 0 && moodSteps <= LETS_GO
          ? "shouts"
          : mood === "windup" || mood === "strike"
            ? "idle"
            : undefined,
      looks: { idle: hornLight, shouts: smear },
    },
    paw: { on: "horn", at: [12, 4], glass: paw },
  },
  poses: {
    idle: {
      pose: {
        ...LISTENS,
        nearEar: { turn: -0.92 },
        farEar: { turn: 0.92 },
        nearTip: { turn: -0.1 },
        farTip: { turn: 0.1 },
      },
      steps: 26,
      ease: overshoot,
    },
    // Who was that? Both of its ears shoot up.
    windup: {
      pose: {
        ...LISTENS,
        horn: { x: 2, y: -34, turn: -0.9 },
        hang: { y: -5 },
        trunk: { tall: 0.1, wide: -0.08 },
        head: { y: -7 },
        nearEar: { turn: -0.22, wide: -0.12 },
        farEar: { turn: 0.22, wide: -0.12 },
        nearWing: { turn: 0.25 },
        farWing: { turn: -0.25 },
      },
      steps: 6,
      next: [
        // It swings back, fills itself with air in three gulps, and out comes its horn.
        {
          after: STARTS,
          pose: {
            ...SHOUTS,
            hang: { turn: 0.3, y: -6 },
            trunk: { wide: 0.7, tall: 0.34, y: 4 },
            head: { turn: -0.3, x: 24, y: -10 },
            cheeks: { wide: 0.1, tall: 0.1 },
            nearEar: { turn: -0.5, wide: 0.3, tall: 0.12 },
            farEar: { turn: 0.5, wide: 0.3, tall: 0.12 },
            nearTip: { turn: -0.2 },
            farTip: { turn: 0.2 },
            nearWing: { turn: 0.75, x: -12 },
            farWing: { turn: -0.75, x: 12 },
            hornLight: { wide: -0.4, tall: -0.4 },
          },
          steps: IS_FULL - STARTS,
          ease: gulps,
        },
        {
          after: IS_FULL,
          pose: {
            ...SHOUTS,
            hang: { turn: 0.38, y: -6 },
            trunk: { wide: 0.86, tall: 0.44, y: 5 },
            head: { turn: -0.38, x: 30, y: -12 },
            cheeks: { wide: 0.25, tall: 0.25 },
            nearEar: { turn: -0.42, wide: 0.36, tall: 0.15 },
            farEar: { turn: 0.42, wide: 0.36, tall: 0.15 },
            nearWing: { turn: 0.9, x: -16 },
            farWing: { turn: -0.9, x: 16 },
            hornLight: { wide: 0, tall: 0 },
          },
          steps: SHUTS_EARS_AT - IS_FULL,
          ease: creep,
        },
        // The last sign: it claps its ears shut, as it knows what comes.
        {
          after: SHUTS_EARS_AT,
          pose: {
            ...SHOUTS,
            tube: { x: 6 },
            bell: { x: 6, wide: 0.1, tall: 0.14 },
            hang: { turn: 0.46, y: -6 },
            trunk: { wide: 0.9, tall: 0.26, y: 5 },
            head: { turn: -0.46, x: 34, y: 2, tall: -0.1, wide: 0.06 },
            cheeks: { wide: 0.5, tall: 0.5 },
            nearEar: { turn: -2.62, x: 2, wide: -0.1, tall: -0.2 },
            farEar: { turn: 2.62, x: -2, wide: -0.1, tall: -0.2 },
            nearTip: { turn: 0.5 },
            farTip: { turn: -0.5 },
            nearWing: { turn: 0.6, x: -14 },
            farWing: { turn: -0.6, x: 14 },
            hornLight: { wide: 0.3, tall: 0.2 },
          },
          steps: 6,
          ease: easeOut,
        },
      ],
    },
    // Out with it, and it swings along after every word.
    strike: {
      pose: {
        ...SHOUTS,
        tube: { x: 18 },
        bell: { x: 16, wide: 0.15, tall: 0.3 },
        hang: { turn: -0.42, tall: 0.05 },
        trunk: { wide: -0.16, tall: 0.1, x: 6 },
        head: { turn: 0.42, x: -6, wide: 0.1, tall: 0.06 },
        cheeks: { wide: -0.96, tall: -0.96 },
        nearEar: { turn: -1 },
        farEar: { turn: -0.8 },
        nearTip: { turn: -0.3 },
        farTip: { turn: -0.3 },
        nearWing: { turn: 1.2 },
        farWing: { turn: 0.9 },
        hornLight: { wide: 0.3, tall: 0.5 },
      },
      steps: 3,
      ease: easeIn,
      next: [
        {
          after: 7,
          pose: {
            ...SHOUTS,
            bell: { x: 17, wide: 0.1, tall: 0.12 },
            hang: { turn: -0.55, tall: 0.07 },
            trunk: { wide: -0.3, tall: 0.14, x: 6 },
            head: { turn: 0.55, x: -10 },
            cheeks: { wide: -0.96, tall: -0.96 },
            nearEar: { turn: -1.05 },
            farEar: { turn: -0.9 },
            nearWing: { turn: 0.9 },
            farWing: { turn: 0.5 },
            hornLight: { wide: -0.5, tall: -0.5 },
          },
          steps: 11,
        },
      ],
    },
    // It has said all that was in it, and hangs there like an empty bag.
    rest: {
      pose: {
        ...LISTENS,
        horn: { x: 34, y: -20, turn: 0.95 },
        paw: { turn: -0.5 },
        hang: { tall: 0.04 },
        trunk: { wide: -0.3, tall: 0.1, y: 6 },
        head: { turn: 0.3, y: 10, x: 4 },
        nearEar: { turn: -1.9 },
        farEar: { turn: 1.85 },
        nearTip: { turn: -0.2 },
        farTip: { turn: 0.2 },
      },
      steps: 16,
      ease: easeOut,
      next: [
        // And? What did they say?
        {
          after: LISTENS_AT,
          pose: {
            ...LISTENS,
            horn: { x: -8, y: -40, turn: -0.2 },
            hang: { turn: -0.12 },
            trunk: { wide: -0.1 },
            head: { turn: 0.02, x: 8, y: 2 },
            nearEar: { turn: -1.7 },
            farEar: { turn: 0.5, wide: 0.16 },
            farTip: { turn: 0.3 },
          },
          steps: 18,
          ease: overshoot,
        },
      ],
    },
    // It has heard itself.
    "rest startled": {
      pose: {
        ...LISTENS,
        horn: { x: 16, y: -8, turn: -1.3 },
        trunk: { tall: 0.14, wide: -0.14 },
        head: { tall: 0.04 },
        nearEar: { turn: -0.62, wide: -0.25 },
        farEar: { turn: 0.62, wide: -0.25 },
        nearWing: { turn: 1.3 },
        farWing: { turn: -1.3 },
      },
      steps: 4,
      next: [
        // And it lets go of its rope.
        {
          after: 7,
          pose: {
            ...LISTENS,
            horn: { x: 20, y: 0, turn: -1 },
            hang: { turn: -0.2, y: 4 },
            grip: { turn: -0.9 },
            trunk: { tall: 0.06 },
            nearEar: { turn: -0.8 },
            farEar: { turn: 0.8 },
            nearWing: { turn: 1.9 },
            farWing: { turn: -1.9 },
          },
          steps: 9,
        },
        {
          after: LANDS,
          pose: {
            ...LISTENS,
            horn: { x: 30, y: 8, turn: -0.15 },
            paw: { turn: 0.5 },
            hang: { y: 26 },
            grip: { turn: -2.5, y: 14 },
            trunk: { wide: 0.28, tall: -0.28 },
            head: { y: 34, wide: 0.06, tall: -0.06 },
            nearEar: { turn: -1.36 },
            farEar: { turn: 1.36 },
            nearTip: { turn: -0.8 },
            farTip: { turn: 0.8 },
            nearWing: { turn: 0.9 },
            farWing: { turn: -0.9 },
            feet: { turn: -0.2, wide: 0.9 },
          },
          steps: 7,
          ease: easeOut,
        },
        // It shakes that off, and feels for its rope.
        {
          after: GETS_UP,
          pose: {
            ...LISTENS,
            horn: { x: 28, y: 6, turn: 0 },
            hang: { y: 12 },
            grip: { y: 6 },
            trunk: { wide: 0.1, tall: -0.1 },
            head: { y: 8, turn: -0.2 },
            nearEar: { turn: -1.6 },
            farEar: { turn: 1.6 },
          },
          steps: 16,
          ease: overshoot,
        },
      ],
    },
    // It hears enough in its sleep, and has shut its ears for that.
    asleep: {
      pose: {
        ...LISTENS,
        horn: { x: 2, y: 28, turn: 1.3 },
        paw: { turn: -1 },
        head: { turn: 0.24, y: 8 },
        nearEar: { turn: -2.5, wide: -0.1 },
        farEar: { turn: 2.5, wide: -0.1 },
        trunk: { wide: 0.06 },
      },
      steps: 24,
    },
  },
  stirs: eavesdropperStirs,
  glow: { color: "#6e3a1c", floor: "#ffb870" },
  splinters: [FUR, FUR_LIGHT, WING, BRASS, LINEN],
}
