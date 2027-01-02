import type { Foe } from "@/src/sim/foes/foe"
import {
  HEAVE_STEPS,
  LAST_SIGN,
  LEANS_FOR,
  POURS_AT,
  REST_STEPS,
  STUCK_STEPS,
  WINDUP_STEPS,
} from "@/src/sim/foes/puddlewick"
import { alongLines, between, line, round, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, type Ease, easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NO_LEAD } from "./pieces"

const PINK = "#ee5c78"
const ROSY = "#ffb48c"
const VIOLET = "#8a2468"
const DEEP_PINK = "#b02e70"
const PALE = "#ffd2c4"
const PALE_DEEP = "#c06a86"
const PALE_HIGH = "#fff6e0"
const FOLD = "#8a1e58"
const FLAME = "#ff9a2e"
const MOLTEN = "#ffc85a"
const AMBER = "#ff9a2e"
const EMBER = "#d85a1a"
/** Melted wax, as it runs along the floor in the end. */
const MELT = "#ff9a78"
const MELT_DEEP = "#b02a5a"
const MELT_HIGH = "#fff0c0"
const NIGHT = "#2a0a2c"
const SMOKE = "#b8a0d8"

/** When each part of its wind-up begins. */
const SINKS = 8
const HEAVES = 27
const HOLDS = 47
const LAST = WINDUP_STEPS - LAST_SIGN
/** It is upright again, and is lit again so long before it can go on. */
/** When the wax around its head has gone hard. */
const SETS = 15
const SLUMPS = STUCK_STEPS + 10
const RISES = REST_STEPS - 20
const LIT_AT = REST_STEPS - 13

type Shift = Partial<Record<"x" | "y" | "turn" | "wide" | "tall", number>>

/** It gets going slowly, and comes to rest slowly. */
const sway: Ease = (part) => part * part * (3 - 2 * part)

const flame = (color: string, light: number): Glass => [
  {
    points: [
      -16, -2, -18, -20, -7, -40, 2, -66, 10, -38, 19, -20, 15, -2, 0, 5,
    ],
    colors: [color],
    light,
    outer: NO_LEAD,
    painted: {
      deep: "#ff5a0a",
      high: "#ffd84a",
      relief: 0.6,
      strokes: [
        wash([0, -4, 0, -14, 1, -28], 10, 0.9, "#fff0a0"),
        wash([-3, 2, 4, 1], 11, 0.4, "#7a6aff"),
      ],
    },
  },
]

/** What is left of it when it has gone out: a curl of smoke. */
const smoke: Glass = [
  {
    points: [
      -3, 0, -8, -14, 3, -28, 8, -40, -3, -54, -8, -66, 2, -80, 4, -66, 14, -54,
      17, -40, 9, -26, 3, -14, 4, 0,
    ],
    colors: [SMOKE],
    light: 0.8,
    outer: NO_LEAD,
    painted: { deep: "#5a4a90", high: "#e8dcff", relief: 0.4 },
  },
]

const foot: Glass = [
  {
    points: [-13, 0, -14, -12, 4, -14, 17, -8, 20, 1],
    colors: [DEEP_PINK],
    painted: { deep: VIOLET, high: ROSY },
  },
]

/** Its eyes are holes in the wax, and what burns in it shines out of them. */
const EYES = {
  at: [
    [-7, -9],
    [25, -9],
  ],
  size: 10.5,
  color: "#ffb02e",
  high: "#fff6c0",
  dark: NIGHT,
} as const

/** So is its mouth. */
const mouth = (a: number, b: number, glows = false): Glass => [
  // Hardly any light comes through it: it is nearly all lead.
  disc(12, 14, a, b, NIGHT, { light: 0.3, outer: Math.min(a, b) * 1.3 }),
  ...(glows
    ? [
        disc(12, 14 + b * 0.45, a * 0.6, b * 0.36, "#ff8a1e", {
          light: 1.5,
          outer: NO_LEAD,
          painted: { deep: "#c8501a", high: "#ffc04a", depth: 0.7 },
        }),
      ]
    : []),
]
/** Lips pressed together, and not quite straight. */
const pressed: Glass = [
  {
    points: [-4, 15, 5, 11, 13, 13, 21, 10, 29, 14, 21, 16, 13, 17, 5, 15],
    colors: [NIGHT],
    light: 0.35,
    outer: 4,
  },
]

/** The corners hang, one lower than the other. */
const droops: Glass = [
  {
    points: [1, 19, 5, 12, 12, 9, 19, 11, 24, 17, 18, 15, 12, 13, 6, 15],
    colors: [NIGHT],
    light: 0.35,
    outer: 3.6,
  },
]

const pool = (color: string, light: number, tall: number): Glass => [
  disc(0, 0, 34, tall, color, {
    light,
    painted: {
      deep: EMBER,
      high: "#fff2a0",
      round: 8,
      strokes: [wash([-10, 1, 12, 1], tall * 0.9, 0.5, "light")],
    },
  }),
  {
    // Its wick.
    points: [-3, 5, -3, -7, 1, -14, 7, -13, 5, -5, 5, 5],
    colors: [NIGHT],
    light: 0.7,
    outer: 1.5,
    painted: { high: "#ff8a3a" },
  },
]

/** All that it has melted, heaped up on its head: this is what it is about to pour. */
const load: Glass = [
  {
    points: [
      -32, 6, -54, -4, -67, -24, -60, -48, -42, -56, -30, -72, -6, -70, 12, -80,
      38, -72, 50, -52, 66, -40, 64, -14, 47, -1, 24, 8,
    ],
    colors: ["#ff7448"],
    light: 1.3,
    outer: 5.5,
    painted: {
      deep: "#a01a50",
      high: "#ffe6a0",
      round: 30,
      relief: 1.25,
      strokes: [
        // It is hottest where it lies on its wick.
        wash([-26, -8, 0, 0, 28, -8], 30, 0.9, "#ffd23a"),
        wash([-10, -22, 4, -26, 18, -20], 16, 0.8, "#fff0a0"),
        line([-58, -22, -50, -40, -34, -44, -24, -60], 7, {
          paint: "#c02a4a",
          strength: 0.7,
        }),
        line([-36, -18, -28, -36, -6, -46, 16, -42, 28, -56], 6, {
          paint: "#c02a4a",
          strength: 0.6,
        }),
        line([30, -14, 44, -24, 42, -40, 54, -42], 6, {
          paint: "#c02a4a",
          strength: 0.6,
        }),
        spot([14, -72, 30, -67, 41, -54, 37, -52, 27, -61, 14, -66], "#fffbe0"),
        spot(round(53, -32, 3.2, 5.5), "#fffbe0"),
        spot(round(-22, -62, 5, 2.6), "#fff0c8"),
      ],
    },
  },
]

/** What is thrown off it. */
const drip = ([x, y]: readonly [number, number], size: number): Shape =>
  disc(x, y, size, size * 0.8, MELT, {
    light: 1.3,
    outer: NO_LEAD,
    painted: { deep: MELT_DEEP, high: MELT_HIGH },
  })

/** It flies over as one great sheet, from behind it to the floor before it. */
const sheet = (points: readonly number[], streaks: readonly number[][]) => [
  {
    points,
    colors: ["#ff8a5a"],
    light: 1.35,
    outer: NO_LEAD,
    painted: {
      deep: MELT_DEEP,
      high: MELT_HIGH,
      round: 16,
      strokes: streaks.map((one, i) =>
        line(one, 9 - i * 2, {
          paint: i % 2 ? PINK : "#ffc04a",
          strength: 0.8,
        }),
      ),
    },
  },
]
const rising: Glass = [
  ...sheet(
    [
      -92, -206, -100, -236, -70, -240, -84, -270, -44, -268, -40, -296, 10,
      -290, 62, -278, 96, -244, 102, -204, 70, -196, 46, -222, 12, -238, -22,
      -228, -44, -234, -62, -214,
    ],
    [
      [-70, -226, -20, -264, 40, -258, 80, -216],
      [-52, -244, -12, -252, 30, -246, 66, -212],
    ],
  ),
  drip([-112, -196], 9),
  drip([-66, -288], 6),
]
const falling: Glass = [
  ...sheet(
    [
      -6, -286, 26, -268, 40, -280, 72, -250, 92, -256, 116, -212, 138, -160,
      152, -96, 150, -34, 128, 0, 84, 2, 50, -18, 52, -66, 70, -112, 66, -160,
      44, -196, 50, -212, 28, -238, 30, -250,
    ],
    [
      [44, -262, 100, -204, 122, -116, 112, -18],
      [62, -214, 92, -156, 92, -84, 78, -16],
      [96, -236, 134, -144, 136, -50],
    ],
  ),
  drip([-22, -268], 7),
  drip([22, -214], 9),
  drip([40, -172], 6),
]
/** And there it lies, and leaps up around its head. */
const slap: Glass = [
  {
    points: [
      48, 2, 38, -26, 22, -50, 50, -38, 62, -62, 74, -34, 98, -74, 104, -34,
      130, -58, 130, -28, 158, -36, 146, -8, 156, 2, 100, 5,
    ],
    colors: [MELT],
    light: 1.25,
    outer: 4,
    painted: {
      deep: MELT_DEEP,
      high: MELT_HIGH,
      round: 14,
      strokes: [wash([60, -6, 100, -12, 140, -6], 14, 0.7, "#ffb83a")],
    },
  },
]

/** It has gone hard around its head, and up its brow as well. */
const crust: Glass = [
  {
    points: [
      34, 2, 44, -14, 62, -18, 72, -36, 82, -38, 88, -20, 104, -18, 116, -46,
      126, -48, 130, -22, 146, -16, 160, 2, 128, 5, 96, 3, 62, 5,
    ],
    colors: [PALE],
    light: 1,
    outer: 5,
    painted: {
      deep: PALE_DEEP,
      high: PALE_HIGH,
      round: 12,
      strokes: [
        spot(round(121, -34, 2.2, 6), "#fff6e0"),
        spot(round(77, -27, 2, 5), "#fff6e0"),
        line([48, -4, 74, -10, 100, -6, 142, -5], 3, {
          paint: FOLD,
          strength: 0.4,
        }),
      ],
    },
  },
]

const wax = { deep: VIOLET, high: ROSY }
const paleWax = { deep: PALE_DEEP, high: PALE_HIGH }

/** An arm that has run down into a sleeve far too long for it, along the x axis. */
const sleeve: Glass = [
  {
    points: [
      -9, 0, -4, -11, 10, -12, 30, -12, 52, -14, 66, -16, 80, -16, 74, -10, 90,
      -6, 77, -1, 92, 5, 75, 7, 80, 14, 64, 14, 48, 12, 28, 11, 6, 10,
    ],
    colors: [PINK],
    light: 1.12,
    outer: 5,
    painted: {
      ...wax,
      round: 11,
      grain: 0,
      strokes: [
        line([10, 4, 30, 3, 52, 6], 3, { paint: FOLD, strength: 0.55 }),
        line([14, -5, 36, -5, 62, -8], 3, { paint: FOLD, strength: 0.55 }),
        // It has dripped over the cuff as well.
        line([70, -13, 68, -4, 71, 8], 7, { paint: PALE, strength: 0.75 }),
        wash([2, -4, 16, -4], 10, 0.35, "light"),
      ],
    },
  },
]

/** Its arms hang a little bent, as the sleeves are heavy. */
const ARM = [1.95, 1.75, 1.45, 1.25]
const FAR_ARM = [1.5, 1.4, 1.2, 1.1]

/** A drop that is still soft, so long, and hangs from 0, 0. */
const drop = (long: number, wide: number, color = PALE): Glass => [
  {
    points: [
      -wide,
      -7,
      wide,
      -7,
      wide * 0.62,
      long * 0.45,
      wide * 0.95,
      long * 0.8,
      0,
      long,
      -wide * 0.95,
      long * 0.8,
      -wide * 0.62,
      long * 0.45,
    ],
    colors: [color],
    light: color === PALE ? 1.08 : 1.45,
    outer: 4.4,
    painted: {
      ...(color === PALE ? paleWax : { deep: MELT_DEEP, high: MELT_HIGH }),
      strokes: [
        spot(round(wide * 0.3, long * 0.72, 2.2, 4), PALE_HIGH as `#${string}`),
      ],
    },
  },
]

/** A ridge of wax over an eye, which says what that eye thinks. */
const brow = (long: number): Glass => [
  {
    points: [-long, 2, -long * 0.5, -6, long * 0.4, -7, long, 0, long * 0.3, 3],
    colors: [PALE],
    light: 1.05,
    outer: 3,
    painted: { ...paleWax, round: 5 },
  },
]

/** One storey of the candle, with the hem of old drips that hangs over the next. */
const storey = (
  wide: number,
  tall: number,
  runs: readonly Shape[] = [],
): Glass => [
  {
    points: [
      -wide,
      10,
      -wide - 1,
      -tall * 0.4,
      -wide + 3,
      -tall - 6,
      0,
      -tall - 12,
      wide - 3,
      -tall - 6,
      wide + 1,
      -tall * 0.4,
      wide + 1,
      8,
      wide * 0.66,
      19,
      wide * 0.28,
      9,
      -wide * 0.16,
      20,
      -wide * 0.58,
      9,
    ],
    colors: [PINK],
    light: 1.06,
    outer: 4.6,
    painted: {
      ...wax,
      round: 30,
      hatch: 0.06,
      grain: Math.PI / 2,
      strokes: [
        wash(
          [wide * 0.5, -tall, wide * 0.62, -tall * 0.4, wide * 0.62, 2],
          13,
          0.24,
          "light",
        ),
        ...between(
          [-wide * 0.7, -tall, -wide * 0.78, 4],
          [wide * 0.76, -tall, wide * 0.8, 4],
          3,
          (points) => line(points, 2.6, { paint: FOLD, strength: 0.42 }),
        ),
      ],
    },
  },
  ...runs,
]

/** A run of wax that has set on its side years ago, from here down. */
const setRun = (x: number, y: number, long: number, wide: number): Shape => ({
  points: [
    x - wide,
    y,
    x,
    y - wide,
    x + wide,
    y,
    x + wide * 0.7,
    y + long * 0.5,
    x + wide * 1.15,
    y + long * 0.86,
    x,
    y + long,
    x - wide * 1.15,
    y + long * 0.86,
    x - wide * 0.7,
    y + long * 0.5,
  ],
  colors: [PALE],
  light: 1,
  outer: 2.6,
  painted: {
    ...paleWax,
    round: 5,
    strokes: [spot(round(x + wide * 0.3, y + long * 0.8, 1.8, 3.4), "#fff6e0")],
  },
})

/*
 * What it does to pass the time, by the steps that it has had nothing to do. Its nose
 * runs, and it sniffs it up. It wipes what is left of that with its sleeve. And a draft
 * gets at its flame: it holds its breath, and looks up at it.
 */
const ROUND = 330
const SNIFFS = 62
const WIPES = 168
const GUTTERS = 262

/** From 0 up to 1 and back again, between these two steps. */
const swell = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.sin(((at - from) / (to - from)) * Math.PI) ** 0.7

/** The same, but it goes up and down softly, and stays up in between. */
const lasts = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : sway(Math.min(1, (at - from) / 18, (to - at) / 30))

const habitsOf = ({ id, moodSteps }: Foe) => {
  const at = (moodSteps + (id - 1) * 97) % ROUND
  return {
    /** How long its drop has got. */
    runs: at < SNIFFS ? at / SNIFFS : at < SNIFFS + 8 ? 0.1 : at / ROUND / 3,
    sniff: swell(at, SNIFFS - 5, SNIFFS + 16),
    wipe: lasts(at, WIPES, WIPES + 72),
    rub: Math.sin((at - WIPES) * 0.42),
    gutter: lasts(at, GUTTERS, GUTTERS + 62),
  }
}

const eyesOf = (foe: Foe) => {
  const { mood, moodSteps } = foe
  if (mood === "windup") {
    if (foe.attack) return "strains"
    if (moodSteps < SINKS + 3) return "wide"
    return moodSteps < LAST ? "strains" : "shut"
  }
  if (mood === "strike") return moodSteps < 9 ? "shut" : "dazed"
  if (mood === "rest") {
    if (!foe.attack && moodSteps < STUCK_STEPS)
      return moodSteps % 23 < 15 ? "dazed" : "shut"
    return moodSteps < LIT_AT ? "tired" : "wide"
  }
  const { sniff, wipe, gutter } = habitsOf(foe)
  if (sniff > 0.3 || wipe > 0.5) return "shut"
  return gutter > 0.2 ? "wide" : "idle"
}

const mouthOf = (foe: Foe) => {
  const { mood, moodSteps } = foe
  if (mood === "windup" && !foe.attack) {
    if (moodSteps < SINKS + 3) return "gasp"
    return moodSteps < HEAVES ? "idle" : "pressed"
  }
  if (mood === "idle" && habitsOf(foe).gutter > 0.2) return "gasp"
  return mood
}

const isHeaving = ({ mood, moodSteps, attack }: Foe) =>
  !attack &&
  ((mood === "windup" && moodSteps >= HEAVES - 5) ||
    (mood === "strike" && moodSteps < 3))

const isOut = ({ mood, moodSteps, attack }: Foe) =>
  !attack &&
  ((mood === "strike" && moodSteps >= 2) ||
    (mood === "rest" && moodSteps < LIT_AT))

/** It lies on its body, whose edge glows for it: a glow of its own would only cost time. */
const ON_IT = { light: PALE, shine: 0 } as const

/** An old candle, bent and run down into a skirt, with sleeves too long for it. */
export const puddlewick: FoeGlass = {
  scale: 1,
  tells: true,
  trick: ["flame"],
  parts: {
    farFoot: { at: [-26, 0], glass: foot },
    nearFoot: { at: [18, 0], glass: foot },
    skirt: {
      at: [0, -10],
      hops: 0.3,
      glass: [
        {
          points: [
            -34, -46, -44, -28, -60, -6, -56, 9, -44, 2, -31, 11, -13, 3, 6, 11,
            25, 3, 42, 11, 52, 3, 61, 6, 58, -16, 44, -30, 36, -46,
          ],
          colors: [PINK],
          cut: alongLines(
            [-26, -62, -34, -30, -44, 14],
            [22, -62, 28, -30, 40, 14],
          ),
          inner: 3,
          painted: {
            deep: VIOLET,
            high: ROSY,
            round: 26,
            hatch: 0.08,
            strokes: [
              // Folds, as in a skirt of cloth.
              ...between(
                [-46, -34, -54, -14, -57, 2],
                [46, -36, 54, -16, 58, 2],
                9,
                (points) => line(points, 3, { paint: FOLD, strength: 0.6 }),
              ),
              wash([-46, -40, 0, -32, 46, -40], 14, 0.4),
              wash([-56, 6, 0, 8, 58, 6], 7, 0.3, "light"),
            ],
          },
        },
      ],
    },
    // Two storeys and a head, so that so much of it can bow.
    trunk: {
      on: "skirt",
      at: [0, -32],
      late: 0.06,
      glass: storey(36, 84, [
        setRun(19, -62, 40, 5),
        setRun(7, -58, 24, 4),
        setRun(-20, -34, 30, 4.5),
      ]),
    },
    farSleeve: {
      on: "trunk",
      at: [26, -80],
      late: 0.13,
      isBehind: true,
      bends: FAR_ARM,
      glass: sleeve,
    },
    neck: {
      on: "trunk",
      at: [0, -80],
      late: 0.06,
      glass: storey(32, 66, [setRun(-20, -18, 22, 4)]),
    },
    head: {
      on: "neck",
      at: [0, -64],
      late: 0.12,
      glass: [
        {
          points: [
            -34, 6, -33, -14, -18, -22, 14, -22, 34, -14, 36, 6, 18, 10, 0, 10,
            -18, 10,
          ],
          colors: [PINK],
          light: 1.08,
          painted: {
            deep: VIOLET,
            high: ROSY,
            round: 30,
            grain: Math.PI / 2,
            strokes: [wash([-20, -12, 10, -10, 28, -10], 16, 0.4, "#ffb05a")],
          },
        },
        {
          // Its brow goes over into its face, without a joint.
          points: [
            -22, -8, 0, -12, 29, -8, 31, 12, 20, 25, 4, 27, -8, 25, -16, 12,
          ],
          colors: [PINK],
          light: 1.08,
          outer: NO_LEAD,
          painted: { deep: VIOLET, high: ROSY, relief: 0.15 },
        },
        {
          // It has run over at the rim for years.
          points: [
            -38, -2, -35, -20, 0, -27, 35, -20, 40, -2, 40, 20, 36, 28, 31, 21,
            29, 0, 14, -5, 0, -5, -16, -3, -32, 0,
          ],
          colors: [PALE],
          light: 1.08,
          outer: 3.6,
          painted: {
            deep: PALE_DEEP,
            high: PALE_HIGH,
            round: 9,
            strokes: [
              line([35, -2, 36, 8, 36, 20], 3, {
                paint: "light",
                strength: 0.6,
              }),
            ],
          },
        },
      ],
    },
    // It wobbles on its head, held by nothing but two sleeves.
    load: {
      on: "head",
      at: [0, -14],
      isBehind: true,
      isLost: true,
      late: 0.3,
      looks: { idle: load },
      wears: (foe) => (isHeaving(foe) ? "idle" : undefined),
    },
    // Some of it is still soft, and swings when it moves.
    drip: {
      ...ON_IT,
      on: "head",
      at: [-25, -8],
      late: 0.5,
      hangs: true,
      glass: drop(50, 10),
    },
    // Too much for one head: some runs over.
    runs: {
      on: "head",
      at: [30, -10],
      late: 0.3,
      hangs: true,
      isLost: true,
      looks: { idle: drop(46, 8, MELT) },
      wears: (foe) => (isHeaving(foe) ? "idle" : undefined),
    },
    face: { on: "neck", at: [2, -34] },
    eyes: {
      ...ON_IT,
      on: "face",
      blinks: true,
      wears: eyesOf,
      looks: {
        idle: lamps(EYES, "calm"),
        wide: lamps(EYES, "wide"),
        strains: lamps(EYES, "angry"),
        shut: lamps(EYES, "shut"),
        dazed: lamps(EYES, "dazed"),
        tired: lamps(EYES, "tired"),
        hurt: lamps(EYES, "shut"),
      },
    },
    farBrow: { ...ON_IT, on: "face", at: [26, -25], gazes: 3, glass: brow(13) },
    nearBrow: {
      ...ON_IT,
      on: "face",
      at: [-7, -26],
      gazes: 3,
      glass: brow(15),
    },
    // Its nose runs, as noses do in a draft.
    nose: {
      ...ON_IT,
      on: "face",
      at: [10, -4],
      late: 0.3,
      hangs: true,
      points: Math.PI / 2,
      glass: drop(23, 7.5),
    },
    mouth: {
      ...ON_IT,
      on: "face",
      at: [0, 12],
      wears: mouthOf,
      looks: {
        idle: droops,
        gasp: mouth(7, 9, true),
        pressed,
        windup: mouth(8, 11, true),
        strike: mouth(13, 11, true),
        rest: mouth(6, 8),
        hurt: mouth(9, 12, true),
      },
    },
    pool: {
      ...ON_IT,
      on: "head",
      at: [0, -16],
      looks: {
        idle: pool(MOLTEN, 1.3, 10),
        windup: pool(AMBER, 1.5, 13),
        strike: pool(AMBER, 1.5, 11),
        rest: pool(DEEP_PINK, 0.8, 8),
      },
    },
    flame: {
      on: "head",
      at: [3, -22],
      late: 0.32,
      hangs: true,
      light: FLAME,
      wears: (foe) => (isOut(foe) ? undefined : "idle"),
      // It is out at once, and smokes.
      isLost: true,
      looks: { idle: flame("#ff9a1e", 1.7) },
    },
    smoke: {
      on: "head",
      at: [3, -26],
      late: 0.7,
      hangs: true,
      light: SMOKE,
      shine: 0,
      isLost: true,
      wears: (foe) =>
        isOut(foe) && foe.mood === "rest" && foe.moodSteps > 8
          ? "idle"
          : undefined,
      looks: { idle: smoke },
    },
    nearSleeve: {
      on: "trunk",
      at: [-26, -79],
      late: 0.16,
      bends: ARM,
      glass: sleeve,
    },
    crust: {
      wears: ({ mood, moodSteps, attack }) =>
        !attack &&
        ((mood === "strike" && moodSteps >= SETS) ||
          (mood === "rest" && moodSteps < STUCK_STEPS))
          ? "idle"
          : undefined,
      looks: { idle: crust },
    },
    // The way that it all goes, for as long as it takes to blink.
    sweep: {
      light: FLAME,
      shine: 0.5,
      isLost: true,
      wears: ({ mood, moodSteps, attack }) => {
        if (mood !== "strike" || attack) return undefined
        if (moodSteps < 2) return "idle"
        if (moodSteps < 5) return "falling"
        return moodSteps < SETS ? "slap" : undefined
      },
      looks: { idle: rising, falling, slap },
    },
  },
  poses: {
    idle: { pose: {}, steps: 16 },
    windup: {
      // It starts: all of it goes up.
      pose: {
        trunk: { turn: -0.05, tall: 0.06 },
        neck: { turn: -0.06, tall: 0.05 },
        head: { turn: -0.06, y: -3 },
        farBrow: { y: -7 },
        nearBrow: { y: -7 },
        nearSleeve: { turn: 0.5 },
        farSleeve: { turn: -0.5 },
        flame: { tall: 0.35 },
        load: { tall: -0.9, wide: -0.5 },
        runs: { tall: -0.9 },
      },
      steps: 6,
      next: [
        {
          // Its flame flares up, and it melts down into itself.
          after: SINKS,
          pose: {
            skirt: { wide: 0.3, tall: -0.18 },
            trunk: { turn: 0.16, tall: -0.22, wide: -0.06 },
            neck: { turn: 0.12, tall: -0.04 },
            head: { turn: 0.06, y: 6, tall: -0.1 },
            farBrow: { turn: 0.3, y: 2 },
            nearBrow: { turn: -0.25, y: 2 },
            nearSleeve: { turn: 0.4 },
            farSleeve: { turn: -0.5 },
            flame: { tall: 1, wide: 0.9, y: -14 },
            load: { tall: -0.66, wide: -0.25 },
            runs: { tall: -0.9 },
          },
          steps: HEAVES - SINKS,
          ease: sway,
        },
        {
          // Up with all of it, in both arms.
          after: HEAVES,
          pose: {
            skirt: { turn: -0.05, wide: -0.08, tall: 0.06 },
            trunk: { turn: -0.14, tall: 0.05 },
            neck: { turn: -0.12 },
            head: { turn: -0.02 },
            farBrow: { turn: 0.35 },
            nearBrow: { turn: -0.35 },
            nearSleeve: { turn: 2.75 },
            farSleeve: { turn: -2.7 },
            flame: { tall: 0.1, wide: 0.2, y: -70 },
            load: { tall: 0.02, wide: 0.05 },
            runs: { tall: -0.6 },
          },
          steps: 17,
          ease: easeOut,
        },
        {
          // It has it, and it is too much.
          after: HOLDS,
          pose: {
            skirt: { turn: -0.07, wide: -0.06, tall: 0.05 },
            trunk: { turn: -0.33, tall: 0.05 },
            neck: { turn: -0.38 },
            head: { turn: -0.1 },
            farBrow: { turn: 0.45, y: 2 },
            nearBrow: { turn: -0.45, y: 2 },
            nearSleeve: { turn: 2.75 },
            farSleeve: { turn: -2.7 },
            flame: { tall: 0.35, wide: 0.4, y: -86 },
            load: { tall: 0.3, wide: 0.3 },
            runs: { tall: 0.3 },
          },
          steps: LAST - HOLDS,
          ease: creep,
        },
        {
          // The last sign: it shuts its eyes, and its flame draws in to a needle.
          after: LAST,
          pose: {
            skirt: { turn: -0.1, x: 8 },
            trunk: { turn: -0.47, tall: 0.03 },
            neck: { turn: -0.54 },
            head: { turn: -0.18, y: 3 },
            farBrow: { turn: 0.5, y: 7 },
            nearBrow: { turn: -0.5, y: 7 },
            nearSleeve: { turn: 2.9 },
            farSleeve: { turn: -2.6 },
            flame: { tall: 0.35, wide: -0.7, y: -86 },
            load: { tall: 0.3, wide: 0.36 },
            runs: { tall: 0.5 },
          },
          steps: 8,
        },
      ],
    },
    strike: {
      // Over it goes, head first.
      pose: {
        skirt: { turn: 0.08, wide: 0.12, tall: -0.04, x: -22 },
        trunk: { turn: 0.7, tall: 0.02 },
        neck: { turn: 0.66 },
        head: { turn: 0.05 },
        farBrow: { turn: 0.3, y: 4 },
        nearBrow: { turn: -0.3, y: 4 },
        nearSleeve: { turn: -1.35, tall: -0.5 },
        farSleeve: { turn: -1.85, tall: -0.6, wide: -0.3 },
        load: { tall: 0.1, wide: -0.25, y: 14 },
        flame: { y: -40 },
        drip: { tall: -0.6 },
        nose: { tall: -0.3 },
      },
      steps: 3,
      ease: easeOut,
      next: [
        {
          // It bounces off the floor, and comes down on it again.
          after: POURS_AT + 2,
          pose: {
            skirt: { turn: 0.06, wide: 0.06, tall: -0.02, x: -22 },
            trunk: { turn: 0.79 },
            neck: { turn: 0.91 },
            head: { turn: 0.2 },
            farBrow: { turn: -0.2, y: -5 },
            nearBrow: { turn: 0.2, y: -5 },
            nearSleeve: { turn: -1.1, tall: -0.35 },
            farSleeve: { turn: -1.5, tall: -0.4, wide: -0.2 },
            drip: { tall: -0.6 },
            nose: { tall: -0.3 },
          },
          steps: 7,
          ease: easeOut,
        },
        {
          after: POURS_AT + 9,
          pose: {
            skirt: { turn: 0.12, wide: 0.16, tall: -0.12, x: -22 },
            trunk: { turn: 0.96 },
            neck: { turn: 1.04 },
            head: { turn: 0.12 },
            nearSleeve: { turn: -1.35, tall: -0.5 },
            farSleeve: { turn: -1.85, tall: -0.6, wide: -0.3 },
            drip: { tall: -0.6 },
            nose: { tall: -0.3 },
          },
          steps: 9,
          ease: easeIn,
        },
      ],
    },
    rest: {
      // Its head is stuck in its own wax.
      pose: {
        skirt: { turn: 0.12, wide: 0.16, tall: -0.12, x: -22 },
        trunk: { turn: 0.96 },
        neck: { turn: 1.04 },
        head: { turn: 0.12 },
        farBrow: { turn: -0.25, y: -2 },
        nearBrow: { turn: 0.25, y: -2 },
        nearSleeve: { turn: -1.35, tall: -0.5 },
        farSleeve: { turn: -1.85, tall: -0.6, wide: -0.3 },
        drip: { tall: -0.6 },
        nose: { tall: -0.3 },
      },
      steps: 8,
      next: [
        {
          // It comes off at last, and it all but goes over backwards.
          after: STUCK_STEPS,
          pose: {
            skirt: { turn: -0.04, wide: 0.1, tall: -0.1 },
            trunk: { turn: -0.12, tall: -0.1 },
            neck: { turn: -0.08, tall: -0.04 },
            head: { turn: -0.1 },
            farBrow: { y: -8 },
            nearBrow: { y: -8 },
            nearSleeve: { turn: -0.5, wide: -0.7 },
            farSleeve: { turn: -0.3, wide: -0.3 },
            nose: { tall: 0.5 },
          },
          steps: 11,
          ease: easeOut,
        },
        {
          // It has burnt down to half of itself, and hangs its head.
          after: SLUMPS,
          pose: {
            skirt: { wide: 0.2, tall: -0.22 },
            trunk: { turn: 0.22, tall: -0.2, wide: 0.06 },
            neck: { turn: 0.3, tall: 0.1 },
            head: { turn: 0.16, y: 5 },
            farBrow: { turn: -0.35 },
            nearBrow: { turn: 0.35 },
            drip: { tall: 0.25 },
            nose: { tall: 0.9 },
            nearSleeve: { turn: -0.15 },
            farSleeve: { turn: -0.25 },
          },
          steps: 15,
          ease: sway,
        },
        {
          // It pulls itself together, and up, and is lit again.
          after: RISES,
          pose: {
            trunk: { turn: -0.05, tall: 0.03 },
            neck: { turn: -0.02 },
            head: { turn: -0.06 },
            farBrow: { y: -4 },
            nearBrow: { y: -4 },
            nearSleeve: { turn: 0.15 },
            farSleeve: { turn: -0.1 },
            flame: { tall: 0.3 },
          },
          steps: 18,
          ease: overshoot,
        },
      ],
    },
  },
  // Soft as it is, it bends about the blow, and its head comes after: up go its sleeves.
  winces: ({ much, away }) => ({
    skirt: { turn: -away * much * 0.05, wide: much * 0.1, tall: -much * 0.08 },
    trunk: { turn: away * much * 0.3, tall: -much * 0.1, wide: much * 0.05 },
    neck: { turn: -away * much * 0.6, tall: much * 0.1 },
    head: { turn: away * much * 0.55, y: -much * 5 },
    nearBrow: { y: -much * 8, turn: -much * 0.4 },
    farBrow: { y: -much * 8, turn: much * 0.4 },
    nose: { tall: much * 0.7, turn: away * much * 0.9 },
    nearSleeve: { turn: much * 1.5 },
    farSleeve: { turn: -much * 1.7 },
    flame: { turn: away * much * 1.1, tall: -much * 0.45 },
  }),
  stirs({ foe, time }): Record<string, Shift> {
    const { mood, moodSteps, attack } = foe
    const flicker = {
      tall: Math.sin(time * 0.33) * 0.1,
      wide: Math.sin(time * 0.24 + 1) * 0.07,
    }
    if (mood === "windup" && !attack && moodSteps >= HEAVES) {
      // It is hardly to be held: the load rolls one way, and all below goes the other.
      const since = moodSteps - HEAVES
      const strain = Math.min(1, since / 30)
      const roll = Math.sin(since * 0.3)
      return {
        trunk: { turn: roll * 0.022 * strain },
        neck: { turn: -Math.sin(since * 0.3 - 0.9) * 0.04 * strain },
        load: {
          turn: -Math.sin(since * 0.3 - 2) * 0.1,
          tall: Math.sin(since * 0.47) * 0.06,
          wide: -Math.sin(since * 0.47) * 0.06,
        },
        farFoot: { turn: Math.max(0, roll) * -0.25 },
        // On their way up they come towards who looks at it.
        nearSleeve: { wide: -swell(since, 0, 16) * 0.35 },
        farSleeve: { wide: -swell(since, 0, 16) * 0.5 },
        flame: flicker,
      }
    }
    if (mood === "rest") {
      if (!attack && moodSteps < STUCK_STEPS) {
        // It pulls, and pulls again, and its neck gets longer.
        const pull =
          swell(moodSteps, 12, 24) * 0.8 + swell(moodSteps, 28, STUCK_STEPS)
        return {
          skirt: { turn: -pull * 0.12, x: -pull * 6 },
          trunk: { turn: -pull * 0.24, tall: pull * 0.06 },
          neck: { tall: pull * 0.16, turn: pull * 0.42 },
          nearSleeve: { turn: pull * 0.35, tall: pull * 0.2 },
          farSleeve: { turn: pull * 0.3 },
          crust: { tall: pull * 0.5, wide: -pull * 0.06 },
        }
      }
      const pant = Math.sin(moodSteps * 0.34)
      return {
        trunk: { tall: pant * 0.04, wide: pant * 0.04 },
        neck: { turn: Math.sin(moodSteps * 0.34 - 0.8) * 0.05 },
        mouth: { tall: pant * 0.4 },
        nearSleeve: { turn: Math.sin(moodSteps * 0.34 - 1.4) * 0.07 },
        smoke: { x: Math.sin(time * 0.1) * 3, tall: Math.sin(time * 0.07) / 6 },
        flame: flicker,
      }
    }
    if (mood !== "idle") return { flame: flicker }

    // Its body sets out first, and its foot is dragged along after it.
    const { sniff, wipe, rub, gutter, runs } = habitsOf(foe)
    const part = (moodSteps % HEAVE_STEPS) / HEAVE_STEPS
    const isLeaning = part < LEANS_FOR
    const lean = isLeaning
      ? sway(part / LEANS_FOR)
      : 1 - sway((part - LEANS_FOR) / (1 - LEANS_FOR))
    const drag = isLeaning
      ? 0
      : Math.sin(((part - LEANS_FOR) / (1 - LEANS_FOR)) * Math.PI)
    const after = Math.sin(part * Math.PI * 2 - 2.2)
    return {
      skirt: {
        wide: lean * 0.1 - drag * 0.1,
        tall: drag * 0.06 - lean * 0.05,
        turn: lean * 0.03,
      },
      trunk: { turn: lean * 0.17 - drag * 0.03 - 0.07 },
      neck: {
        turn: after * 0.07 - sniff * 0.1 + wipe * 0.1 - gutter * 0.06,
        tall: sniff * 0.05 - gutter * 0.07,
      },
      head: { turn: after * 0.06 - sniff * 0.14 + wipe * 0.06, y: -sniff * 3 },
      farFoot: { x: lean * 8 - 4, turn: -drag * 0.35 },
      nearFoot: { x: lean * 10 - 5, turn: drag * 0.25 },
      farBrow: { y: -gutter * 7 + wipe * 4 + sniff * 4, turn: after * 0.06 },
      nearBrow: { y: -gutter * 7 + wipe * 4 + sniff * 4, turn: after * -0.06 },
      nose: { tall: runs * 0.9 - 0.15 - sniff * 0.6 - wipe * 0.3 },
      nearSleeve: {
        turn: after * 0.12 - wipe * (2.35 + rub * 0.16),
        // It comes towards who looks at it, and so looks shorter.
        wide: -wipe * 0.7,
      },
      farSleeve: { turn: after * 0.12 - gutter * 2.3, wide: -gutter * 0.9 },
      flame: {
        tall: flicker.tall - gutter * 0.62,
        wide: flicker.wide - gutter * 0.4,
        turn: -gutter * 0.5,
      },
    }
  },
  glow: { color: "#c85a2a", floor: "#ff9a4a" },
  splinters: [PINK, PALE, FLAME, DEEP_PINK, MOLTEN],
}
