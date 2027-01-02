import type { Foe } from "@/src/sim/foes/foe"
import { FLOATS, LIFTS, lyingOf, WINDUP } from "@/src/sim/foes/highstrung"
import { DOWNED } from "@/src/sim/foes/swoop"
import { between, line, round, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { HURT, isReeling } from "./flinch"
import { NO_LEAD } from "./pieces"

const AQUA = "#1f9fc0"
const SILK = "#f6dca0"
const BOW = "#ff8a58"
const CANE = "#c87a3a"
const STRING = "#f4e4c0"
const NIGHT = "#140e34"

const aqua = { deep: "#1c2486", high: "#b6fff0" }
const silk = { deep: "#a05a94", high: "#fffbe0" }
const bow = { deep: "#8a2a6a", high: "#ffe0a8" }
const cane = { deep: "#5a1f48", high: "#ffd088" }

/** Its tips: up, aside where its cross bar ends, and down. The bar is at 0. */
const TOP = -88
const ASIDE = 84
const BOTTOM = 118
/** Here its ribbons are tied on. */
const TIED = ASIDE - 10

/** One half of its sail, from its spine at x = 0 to this side. It folds along that. */
const half = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value : value * way))
  const upper = way > 0 ? AQUA : SILK
  const pane = (
    points: readonly number[],
    isAqua: boolean,
    strokes: NonNullable<Shape["painted"]>["strokes"],
  ): Shape => ({
    points: at(points),
    colors: [isAqua ? AQUA : SILK],
    isSharp: true,
    light: 1.12,
    outer: 5.6,
    painted: {
      ...(isAqua ? aqua : silk),
      round: 22,
      relief: 0.8,
      hatch: 0.08,
      grain: way * 0.9,
      strokes,
    },
  })
  return [
    // The lower pane bellies a little in the wind.
    pane(
      [-2, -2, ASIDE, -3, 62, 34, 32, 76, 0, BOTTOM, -2, 60],
      upper !== AQUA,
      [
        wash(at([8, 12, 60, 10]), 16, 0.45),
        ...between(
          at([10, 22, 12, 60, 4, 100]),
          at([58, 14, 44, 44, 16, 90]),
          4,
          (points) => line(points, 2.6, { strength: 0.32 }),
        ),
      ],
    ),
    pane([-2, TOP, 2, TOP, 38, -48, ASIDE, -3, 40, 1, -2, 0], upper === AQUA, [
      wash(at([10, -62, 40, -30]), 15, 0.5, way > 0 ? "#d6fff0" : "#ffffff"),
      line(at([12, -6, 44, -14, 72, -6]), 2.6, { strength: 0.35 }),
    ]),
  ]
}

/** What holds it in shape: a cane from tip to tip. */
const spine: Glass = [
  {
    points: [
      -5,
      TOP - 9,
      5,
      TOP - 9,
      5.5,
      0,
      4,
      BOTTOM + 7,
      -4,
      BOTTOM + 7,
      -5.5,
      0,
    ],
    colors: [CANE],
    light: 1.15,
    outer: 4.2,
    painted: {
      ...cane,
      round: 5,
      strokes: [-50, 46, 82].map((y) =>
        line([-5, y, 5, y + 1], 3, { strength: 0.6 }),
      ),
    },
  },
]

const eye = (look: Look): Glass =>
  ([-23, 23] as const).flatMap((x, i) =>
    lampEye(
      {
        x,
        y: 0,
        size: 13.5,
        color: "#ffc23a",
        high: "#fff8c0",
        inward: i ? -1 : 1,
        dark: NIGHT,
        pupil: NIGHT,
      },
      look,
    ),
  )

/** Its mouth is a seam, and somebody has sewn it rather tight. */
const seam = (way: "tight" | "open" | "flat"): Glass => {
  if (way === "open")
    return [
      {
        points: round(0, 4, 12, 15),
        colors: [NIGHT],
        light: 0.4,
        outer: 3,
        painted: { high: "#5a2a90" },
      },
    ]
  const deep = way === "tight" ? 6 : 2
  const points = [
    -24,
    0,
    -16,
    -deep,
    -8,
    deep,
    0,
    -deep,
    8,
    deep,
    16,
    -deep,
    24,
    0,
  ]
  return [
    {
      points: [
        ...points.map((value, i) => (i % 2 ? value - 2.6 : value)),
        ...Array.from({ length: 7 }, (_, i) => [
          points[12 - i * 2],
          points[13 - i * 2] + 2.6,
        ]).flat(),
      ],
      colors: [NIGHT],
      isSharp: true,
      light: 0.4,
      outer: 1.6,
      painted: {},
    },
  ]
}

/** A bow of ribbon, as on the tail of every kite. */
const knot = (size: number): Glass => [
  ...([-1, 1] as const).map((way): Shape => ({
    points: [
      0,
      0,
      way * 12,
      -13,
      way * 27,
      -15,
      way * 24,
      0,
      way * 28,
      13,
      way * 12,
      12,
    ].map((value) => value * size),
    colors: [BOW],
    light: 1.15,
    outer: 4.4,
    painted: {
      ...bow,
      round: 9,
      strokes: [
        line(
          [way * 5, 0, way * 14, -3, way * 21, -6].map((v) => v * size),
          2.6,
          { strength: 0.5 },
        ),
      ],
    },
  })),
  {
    points: round(0, 0, 6.5 * size),
    colors: [BOW],
    light: 1.25,
    outer: 3.6,
    painted: { ...bow, round: 5 },
  },
]

const cord = (long: number): Glass => [
  {
    points: [-3, -2.6, long + 3, -2.6, long + 3, 2.6, -3, 2.6],
    colors: [STRING],
    isSharp: true,
    light: 1.15,
    outer: 3.4,
    painted: { deep: "#a06a7a", high: "#ffffff", round: 3 },
  },
]
const LINKS = 3
const LINK = 42

/** What is left of its string, with an end that has been chewed. */
const stub: Glass = [
  {
    points: [
      -3, 0, -4, 20, 2, 36, -3, 52, -10, 62, -3, 60, -1, 68, 3, 59, 10, 63, 6,
      50, 9, 36, 3, 20, 3, 0,
    ],
    colors: [STRING],
    light: 1.15,
    outer: 3.4,
    painted: { deep: "#a06a7a", high: "#ffffff", round: 3 },
  },
]

const ribbon = (way: 1 | -1): Glass => [
  {
    points: [
      0,
      -6,
      way * 16,
      -10,
      way * 36,
      -5,
      way * 52,
      -13,
      way * 47,
      0,
      way * 54,
      10,
      way * 36,
      8,
      way * 16,
      5,
      0,
      7,
    ],
    colors: [BOW],
    light: 1.1,
    outer: 4.4,
    painted: {
      ...bow,
      round: 7,
      strokes: [
        line([way * 4, 0, way * 20, -3, way * 40, 1], 2.4, { strength: 0.45 }),
      ],
    },
  },
]

const streak = (
  x: number,
  long: number,
  wide: number,
  color: string,
): Shape => ({
  points: [
    x - wide,
    0,
    x - wide * 0.8,
    long * 0.5,
    x,
    long,
    x + wide * 0.6,
    long * 0.5,
    x + wide,
    -6,
  ],
  colors: [color],
  light: 1.25,
  outer: NO_LEAD,
  painted: { high: "#eafff8", round: wide },
})

const isLying = (foe: Foe) => lyingOf(foe) !== null
const isLifting = (foe: Foe) => (lyingOf(foe)?.left ?? LIFTS) < LIFTS
const isFloating = (foe: Foe) => (lyingOf(foe)?.since ?? FLOATS) < FLOATS

const faceOf = (foe: Foe): string => {
  const { mood, moodSteps, attack } = foe
  if (foe.isAsleep) return "shut"
  if (isLying(foe)) {
    if (isLifting(foe)) return "wide"
    if (attack === DOWNED) return "dazed"
    return isFloating(foe) ? "wide" : "tired"
  }
  if (mood === "strike") return "angry"
  if (mood !== "windup") return "idle"
  return moodSteps < WINDUP.tugs ? "wide" : "angry"
}
const mouthOf = (foe: Foe): string => {
  if (isLying(foe)) return isFloating(foe) ? "open" : "flat"
  if (foe.mood === "windup")
    return foe.moodSteps < WINDUP.taut ? "idle" : "open"
  return "idle"
}

/**
 * How far each half is turned to us: at 0 it lies open, and at -0.6 it is folded. The
 * ribbons stay at its corners, and trail by so much.
 */
const open = (by: number, front = by, trail = 0) => ({
  back: { wide: by },
  front: { wide: front },
  backRibbon: { x: -TIED * by, turn: trail },
  frontRibbon: { x: TIED * front, turn: -trail },
})
const HIDDEN = { tall: -1, wide: -1 }
const PLAIN = { smear: HIDDEN }

/** The way that its top points, as it flies along this. */
const alongWay = (ahead: number, down: number) =>
  Math.atan2(down, Math.max(1, ahead)) + Math.PI / 2

type Stirs = NonNullable<FoeGlass["stirs"]>
const stirs: Stirs = ({ foe, time, ahead, down, flung }): ReturnType<Stirs> => {
  const lies = lyingOf(foe)
  if (lies) {
    const { since } = lies
    if (foe.attack === DOWNED) {
      // It spins down, and then only its tail still twitches.
      const spins = Math.max(0, 1 - since / 26)
      return {
        body: { turn: -(spins ** 2) * Math.PI * 2 },
        stub: { turn: Math.sin(since * 0.4) * 0.2 },
      }
    }
    // To and fro it floats down, as a leaf does.
    const floats = Math.max(0, 1 - since / (FLOATS * 1.6))
    const pants = Math.sin(since * 0.2) * (1 - floats)
    return {
      body: {
        turn: Math.sin(since * 0.26) * 0.5 * floats,
        x: Math.sin(since * 0.26) * 26 * floats,
      },
      back: { wide: pants * 0.04 },
      front: { wide: -pants * 0.04 },
    }
  }
  switch (foe.mood) {
    case "strike":
      return { body: { turn: alongWay(ahead, down) } }
    case "windup": {
      const held = foe.moodSteps - WINDUP.taut
      const hums = held > 0 ? Math.sin(time * 1.9) * 0.05 : 0
      return {
        body: { turn: hums * 0.4 },
        back: { wide: hums },
        front: { wide: -hums },
      }
    }
    default: {
      const sways = Math.sin(time * 0.07)
      const later = Math.sin(time * 0.07 - 0.9)
      // It jumps at every little tug.
      const at = time % 190
      // As it goes up, its tail comes off the floor last.
      const drags = Math.max(0, Math.min(1, 1.7 - foe.moodSteps / 36))
      const tug =
        at < 26 ? Math.sin((at / 26) * Math.PI * 3) * (1 - at / 26) : 0
      return {
        body: {
          turn: sways * 0.13 + ahead * 0.022 + tug * 0.2 + flung() * 0.1,
          y: later * 8 + tug * 8 - drags * 34,
        },
        back: { wide: Math.sin(time * 0.23) * 0.05 },
        front: { wide: Math.sin(time * 0.23 + 1.4) * 0.05 },
        mouth: { x: Math.sin(time * 0.6) * (at > 120 ? 2 : 0) },
        stub: { turn: -tug * 0.6 },
        cord0: { turn: drags * 1.3 },
      }
    }
  }
}

/** A kite that has bitten through its string, and has been a bundle of nerves ever since. */
export const highstrung: FoeGlass = {
  scale: 0.8,
  gives: 0.5,
  hovers: (foe) => !isLying(foe),
  acts: (foe) => {
    if (isLying(foe)) {
      if (isLifting(foe)) return "lifts"
      if (foe.attack === DOWNED) return DOWNED
      return isFloating(foe) ? "floats" : "lies"
    }
    return isReeling(foe) ? HURT : foe.attack
  },
  parts: {
    body: { at: [0, -112] },
    smear: {
      on: "body",
      light: "#9af4ff",
      shine: 0.2,
      looks: {
        idle: [
          streak(-26, 250, 12, AQUA),
          streak(26, 230, 11, AQUA),
          streak(0, 300, 13, SILK),
        ],
      },
      wears: ({ mood }) => (mood === "strike" ? "idle" : undefined),
    },
    // Its tail: a cord with three bows, each on the one before.
    ...Object.fromEntries(
      Array.from({ length: LINKS }, (_, i) => [
        [
          `cord${i}`,
          {
            on: i === 0 ? "body" : `cord${i - 1}`,
            at: i === 0 ? ([0, BOTTOM] as const) : ([LINK, 0] as const),
            late: 0.5 + i * 0.12,
            points: 0,
            isBehind: i === 0,
            glass: cord(LINK),
          },
        ],
        [
          `bow${i}`,
          {
            on: `cord${i}`,
            at: [LINK, 0] as const,
            clings: true,
            glass: knot(0.96 - i * 0.14),
          },
        ],
      ]).flat() as [string, FoeGlass["parts"][string]][],
    ),
    backRibbon: {
      on: "body",
      at: [-TIED, -2],
      late: 0.6,
      points: Math.PI,
      glass: ribbon(-1),
    },
    frontRibbon: {
      on: "body",
      at: [TIED, -2],
      late: 0.6,
      points: 0,
      glass: ribbon(1),
    },
    back: { on: "body", glass: half(-1) },
    front: { on: "body", glass: half(1) },
    spine: { on: "body", glass: spine },
    stub: {
      on: "body",
      at: [0, 56],
      late: 0.7,
      hangs: true,
      points: Math.PI / 2,
      glass: stub,
    },
    eyes: {
      on: "body",
      at: [0, -24],
      gazes: 5,
      blinks: true,
      isInner: true,
      looks: {
        idle: eye("calm"),
        wide: eye("wide"),
        angry: eye("angry"),
        tired: eye("tired"),
        dazed: eye("dazed"),
        shut: eye("shut"),
        hurt: eye("shut"),
      },
      wears: faceOf,
    },
    mouth: {
      on: "body",
      at: [0, 26],
      gazes: 3,
      isInner: true,
      looks: { idle: seam("tight"), open: seam("open"), flat: seam("flat") },
      wears: mouthOf,
    },
  },
  poses: {
    idle: {
      pose: {
        ...PLAIN,
        ...open(-0.08),
        body: { turn: 0.1 },
        cord0: { turn: 1.9 },
        cord1: { turn: 0.2 },
        cord2: { turn: 0.2 },
      },
      steps: 18,
    },
    asleep: {
      pose: {
        ...PLAIN,
        ...open(-0.3),
        cord0: { turn: 1.57 },
      },
      steps: 24,
    },
    "idle hurt": {
      pose: {
        ...PLAIN,
        ...open(-0.45, -0.1),
        body: { turn: -0.6, x: -12 },
        cord0: { turn: 0.9 },
        cord1: { turn: -0.5 },
        cord2: { turn: -0.6 },
      },
      steps: 4,
      ease: overshoot,
    },
    windup: {
      // There it is again, that tug!
      pose: {
        ...PLAIN,
        ...open(-0.28),
        body: { turn: 0.34, y: 14, tall: 0.06 },
        cord0: { turn: 1.57 },
        cord1: { turn: 0 },
        cord2: { turn: 0 },
      },
      steps: 6,
      next: [
        {
          // The wind takes it: back it leans, with all of its sail spread.
          after: WINDUP.tugs,
          steps: WINDUP.taut - WINDUP.tugs - 4,
          ease: easeOut,
          pose: {
            ...PLAIN,
            ...open(0.14),
            body: { turn: -0.62, x: -14, y: -24 },
            cord0: { turn: 1.1 },
            cord1: { turn: -0.35 },
            cord2: { turn: -0.35 },
          },
        },
        {
          // It stands there taut, and hums.
          after: WINDUP.taut,
          steps: 12,
          ease: overshoot,
          pose: {
            ...PLAIN,
            ...open(0.26, 0.26, 0.5),
            body: { turn: -0.8, x: -24, y: -34, tall: 0.08 },
            cord0: { turn: 0.95 },
            cord1: { turn: -0.1 },
            cord2: { turn: -0.1 },
          },
        },
        {
          // The last sign: over it goes, nose down, and folds itself as thin as a dart.
          after: WINDUP.folds,
          steps: WINDUP.goes - WINDUP.folds,
          ease: easeIn,
          pose: {
            ...PLAIN,
            ...open(-0.5, -0.5, -0.9),
            body: { turn: 2.3, x: -4, y: -6, tall: 0.04 },
            cord0: { turn: 1.57 },
            cord1: { turn: 0 },
            cord2: { turn: 0 },
          },
        },
      ],
    },
    strike: {
      pose: {
        smear: {},
        ...open(-0.46, -0.46, -1.2),
        body: { tall: 0.1, y: 40 },
        cord0: { turn: 1.57 },
        cord1: { turn: 0 },
        cord2: { turn: 0 },
      },
      steps: 4,
      ease: easeOut,
    },
    // There is no wind down here.
    "rest floats": {
      pose: {
        ...PLAIN,
        ...open(0.04),
        body: { turn: 0.5, y: 10, tall: -0.1 },
        cord0: { turn: 2.4 },
        cord1: { turn: 0.3 },
        cord2: { turn: 0.3 },
      },
      steps: 10,
      ease: easeOut,
    },
    // It has sunk down on its own tail, and hangs its head.
    "rest lies": {
      pose: {
        ...PLAIN,
        ...open(0.08, -0.16),
        body: { turn: 0.34, y: 34, tall: -0.3 },
        cord0: { turn: 2.8 },
        cord1: { turn: 0.4 },
        cord2: { turn: 0.3 },
      },
      steps: 16,
      ease: overshoot,
    },
    // Head over heels, and wound up in what it has of string.
    "rest downed": {
      pose: {
        ...PLAIN,
        ...open(0.06, -0.24),
        body: { turn: 2.7, y: 26, tall: -0.2 },
        cord0: { turn: 0.6 },
        cord1: { turn: 1.1 },
        cord2: { turn: 1.1 },
      },
      steps: 14,
      ease: easeOut,
    },
    "rest lifts": {
      pose: {
        ...PLAIN,
        ...open(-0.3),
        body: { turn: 0.1, y: 2, tall: 0.06 },
        cord0: { turn: 2.9 },
        cord1: { turn: 0.2 },
        cord2: { turn: 0.2 },
      },
      steps: 12,
      ease: easeOut,
    },
    rest: { pose: { ...PLAIN, body: { y: 20 } }, steps: 10 },
  },
  stirs,
  winces: ({ flung, much }) => ({
    body: { turn: flung() * 0.24, x: flung() * 10 },
    back: { wide: -Math.max(0, much) * 0.2 },
    front: { wide: -Math.max(0, much) * 0.3 },
    cord0: { turn: -flung(1) * 0.6 },
    cord1: { turn: -flung(2) * 0.6 },
    cord2: { turn: -flung(3) * 0.6 },
    stub: { turn: -flung(2) * 0.9 },
  }),
  glow: { color: "#4ad0e0", floor: "#c8fff0" },
  splinters: [AQUA, SILK, BOW, CANE],
}
