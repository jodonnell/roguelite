import { ASK } from "@/src/sim/foes/ask"
import { snapOf } from "@/src/sim/foes/omnibus"
import { between, line, round, spot, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"

const LEAF = "#44b04c"
const LEAF_DEEP = "#1c6a74"
const LEAF_HIGH = "#d8f884"
const PLUM = "#a8449c"
const PLUM_DEEP = "#6a2490"
const PLUM_HIGH = "#ffb0d0"
const PAPER = "#ffdf9c"
const PAPER_DEEP = "#b05a50"
const PAPER_HIGH = "#fffbd8"
const GOLD = "#f4b83a"
const GOLD_DEEP = "#a0442c"
const GOLD_HIGH = "#fff4a8"
const LEATHER = "#8a4a3c"
const NIGHT = "#1a0c3c"

const leaf = { deep: LEAF_DEEP, high: LEAF_HIGH }
const plum = { deep: PLUM_DEEP, high: PLUM_HIGH }
const gold = { deep: GOLD_DEEP, high: GOLD_HIGH }
const leather = { deep: "#30104c", high: "#f0a878" }

/** A closed book from its foot up: a round spine behind, the pages in front. */
const tome = (
  width: number,
  height: number,
  color: string,
  cloth: typeof leaf,
): Shape[] => {
  const left = -width / 2
  const right = width / 2
  const board = height * 0.31
  return [
    {
      points: [
        left + 18,
        -height,
        right - 3,
        -height,
        right + 3,
        -height + 3,
        right + 3,
        -3,
        right - 3,
        0,
        left + 18,
        0,
        left + 5,
        -height * 0.1,
        left - 3,
        -height * 0.32,
        left - 5,
        -height / 2,
        left - 3,
        -height * 0.68,
        left + 5,
        -height * 0.9,
      ],
      colors: [color],
      isSharp: true,
      light: 1.3,
      outer: 5.5,
      painted: {
        ...cloth,
        round: 6,
        relief: 0.6,
        hatch: 0.12,
        // Gold on its back, and that is all it boasts of.
        strokes: [4, 15].map((x) =>
          line(
            [
              left + x,
              -height * 0.86,
              left + x - 5,
              -height / 2,
              left + x,
              -height * 0.14,
            ],
            3,
            { width: [3], paint: GOLD, strength: 0.9 },
          ),
        ),
      },
    },
    {
      points: [
        left + 30,
        -height + board,
        right + 1,
        -height + board,
        right - 5,
        -height / 2,
        right + 1,
        -board,
        left + 30,
        -board,
        left + 25,
        -height / 2,
      ],
      colors: [PAPER],
      isSharp: true,
      light: 1.35,
      outer: 2.4,
      painted: {
        deep: PAPER_DEEP,
        high: PAPER_HIGH,
        round: 8,
        strokes: between(
          [left + 32, -height + board + 4, right - 6, -height + board + 4],
          [left + 32, -board - 4, right - 6, -board - 4],
          3,
          (points) => line(points, 1.8, { paint: "#a0584c", strength: 0.6 }),
        ),
      },
    },
  ]
}

/** Brass on the corners of a book, that have been knocked about a good deal. */
const corners = (width: number, height: number): Shape[] =>
  ([1, -1] as const).map((up) => {
    const x = width / 2
    const y = up > 0 ? -height : 0
    return {
      points: [
        x - 22,
        y,
        x + 5,
        y - up * 2,
        x + 5,
        y + up * 14,
        x - 4,
        y + up * 11,
      ],
      colors: [GOLD],
      isSharp: true,
      light: 1.35,
      outer: 3.4,
      painted: {
        ...gold,
        round: 5,
        strokes: [spot(round(x - 3, y + up * 5, 2), "ink")],
      },
    }
  })

/** Folded pages between its books, like those of an accordion, from 0, 0 ahead. */
const FOLDS = 7
const bellows: Glass = Array.from({ length: FOLDS }, (_, i) => {
  const x = i * 15
  return {
    points: [x, -31, x + 8, -26, x + 15, -31, x + 15, 27, x + 8, 22, x, 27],
    colors: [PAPER],
    isSharp: true,
    light: i % 2 ? 1.1 : 1.3,
    outer: 3,
    painted: {
      deep: PAPER_DEEP,
      high: PAPER_HIGH,
      round: 6,
      strokes: [wash([x + 1, -26, x + 1, 24], 7, 0.6)],
    },
  }
})

const teeth = (from: number, count: number, way: 1 | -1): Shape[] =>
  Array.from({ length: count }, (_, i) => {
    const x = from + i * 20
    return {
      points: [x, way * -4, x + 18, way * -4, x + 9, way * 15],
      colors: ["#ffeec0"],
      isSharp: true,
      light: 1.7,
      outer: 2.4,
      painted: { deep: "#f0b0a0", high: "#fffce8", relief: 0.4 },
    }
  })

/** A stocking that has slipped, and a boot that is too large for it. */
const boot: Glass = [
  {
    points: [-9, -14, 9, -14, 8, 16, -8, 16],
    colors: [PLUM],
    light: 1.2,
    outer: 4.4,
    painted: {
      ...plum,
      strokes: [-6, 2, 10].map((y) =>
        line([-9, y, 0, y + 2, 9, y], 3.4, { width: [3.4], paint: PLUM_HIGH }),
      ),
    },
  },
  {
    points: [
      -14, 8, 0, 5, 13, 9, 14, 17, 27, 20, 33, 29, 31, 38, -15, 38, -17, 24,
    ],
    colors: [LEATHER],
    light: 1.15,
    painted: {
      ...leather,
      round: 8,
      strokes: [
        line([-15, 32, 30, 32], 3, { width: [3], strength: 0.8 }),
        line([6, 13, 14, 20], 2.4, { paint: GOLD_HIGH, strength: 0.8 }),
        line([1, 17, 9, 23], 2.4, { paint: GOLD_HIGH, strength: 0.8 }),
      ],
    },
  },
]

/** Its eyes bulge out of its cover, as those of a frog do. */
const eyesIn = (look: Look, height: number, pupil?: string): Glass => [
  ...[4, 45].map((x): Shape => ({
    points: [
      x - 25,
      5,
      x - 23,
      -height * 0.6,
      x - 12,
      -height,
      x + 12,
      -height,
      x + 23,
      -height * 0.6,
      x + 25,
      5,
    ],
    colors: [LEAF],
    light: 1.4,
    outer: 5.5,
    painted: { ...leaf, round: 9, relief: 0.6 },
  })),
  ...([4, 45] as const).flatMap((x, i) =>
    lampEye(
      {
        x: x + 3,
        y: -height * 0.46,
        size: Math.min(12.5, height * 0.36),
        color: "#ffc83a",
        high: "#fffbd0",
        inward: i ? -1 : 1,
        dark: NIGHT,
        pupil,
      },
      look,
    ),
  ),
]

/** How far out its jaws are in a snap, which is as far as it hurts. */
const SNAPS_BY = 164
/** Whatever is only seen when it opens its mouth. */
const SHUT = {
  teeth: { y: -10 },
  lowTeeth: { y: 10 },
  topTeeth: { y: -12 },
  jawTeeth: { y: 12 },
  throat: { tall: -1 },
  bellows: { wide: -1 },
} as const

/** Three old books bound up in one strap, that go everywhere together. */
export const omnibus: FoeGlass = {
  scale: 0.59,
  trick: ["strap"],
  parts: {
    farBoot: { at: [-34, -38], glass: boot },
    nearBoot: { at: [22, -38], glass: boot },
    low: {
      at: [0, -28],
      hops: 0.2,
      glass: [...tome(152, 42, LEAF, leaf), ...corners(152, 42)],
    },
    gape: {
      on: "low",
      at: [0, -42],
      isBehind: true,
      glass: [
        {
          points: [-50, 6, 62, 6, 62, -30, -50, -30],
          colors: ["#7a1c5c"],
          isSharp: true,
          light: 0.7,
          painted: { deep: NIGHT, high: "#ff8a5a" },
        },
      ],
    },
    lowTeeth: {
      on: "low",
      at: [0, -42],
      isBehind: true,
      glass: teeth(-12, 4, -1),
    },
    // What holds its books together, when they go for somebody.
    bellows: {
      on: "low",
      at: [-20, -62],
      isBehind: true,
      glass: bellows,
    },
    middle: {
      on: "low",
      at: [5, -42],
      hops: 0.45,
      late: 0.1,
      glass: [...tome(134, 36, PLUM, plum), ...corners(134, 36)],
    },
    teeth: {
      on: "middle",
      isBehind: true,
      glass: teeth(-26, 5, 1),
    },
    throat: {
      on: "middle",
      at: [0, -36],
      isBehind: true,
      glass: [
        {
          points: [-46, 8, 60, 8, 64, -40, -46, -12],
          colors: ["#7a1c5c"],
          isSharp: true,
          light: 0.75,
          painted: { deep: NIGHT, high: "#ff8a5a" },
        },
      ],
    },
    jawTeeth: {
      on: "middle",
      at: [0, -36],
      isBehind: true,
      glass: teeth(-22, 4, -1),
    },
    // It tastes everything that it has read.
    tongue: {
      on: "middle",
      at: [16, -36],
      late: 0.6,
      bends: [0.15, 0.6, 1.1, 1.35],
      glass: [
        {
          points: [
            -4, -8, 20, -9, 46, -9, 60, -12, 53, 0, 60, 12, 46, 9, 20, 9, -4, 8,
          ],
          colors: ["#ff7a96"],
          isSharp: true,
          light: 1.1,
          outer: 4.4,
          painted: { deep: "#a02a7a", high: "#ffd0b8", relief: 0.5, grain: 0 },
        },
      ],
    },
    top: {
      on: "middle",
      at: [-4, -36],
      hops: 0.7,
      late: 0.15,
      glass: [...tome(146, 42, LEAF, leaf), ...corners(146, 42)],
    },
    topTeeth: {
      on: "top",
      isBehind: true,
      glass: teeth(-30, 5, 1),
    },
    bookmark: {
      on: "top",
      at: [-58, -20],
      isBehind: true,
      late: 0.22,
      bends: [2.5, 1.9, 1.7, 1.6],
      glass: [
        {
          points: [0, -9, 24, -9, 52, -10, 43, 0, 52, 10, 24, 9, 0, 9],
          colors: [PLUM],
          isSharp: true,
          light: 1.15,
          painted: { ...plum, round: 8 },
        },
      ],
    },
    eyes: {
      on: "top",
      at: [0, -42],
      blinks: "down",
      looks: {
        idle: eyesIn("calm", 36),
        windup: eyesIn("angry", 27, "#e81c10"),
        strike: eyesIn("wide", 35, "#e81c10"),
        rest: eyesIn("tired", 32),
      },
    },
    strap: {
      on: "low",
      at: [-32, 3],
      glass: [
        {
          points: [-10, 0, 10, 0, 10, -124, -10, -124],
          colors: [LEATHER],
          isSharp: true,
          light: 1.1,
          outer: 5,
          painted: {
            ...leather,
            round: 8,
            strokes: [-14, -30, -92, -108].map((y) =>
              spot(round(0, y, 2.8), "ink"),
            ),
          },
        },
        {
          points: [-18, -45, 18, -45, 18, -79, -18, -79],
          colors: [GOLD],
          isSharp: true,
          light: 1.35,
          outer: 5,
          painted: { ...gold, round: 8 },
        },
        {
          points: [-8, -54, 8, -54, 8, -70, -8, -70],
          colors: [LEATHER],
          isSharp: true,
          light: 0.8,
          outer: 3,
          painted: {
            ...leather,
            strokes: [
              line([0, -53, 0, -71], 4, { width: [4], paint: GOLD_HIGH }),
            ],
          },
        },
      ],
    },
  },
  poses: {
    idle: {
      pose: {
        ...SHUT,
        low: { turn: 0.02 },
        middle: { x: 5, turn: -0.05 },
        top: { x: -7, turn: 0.07 },
      },
    },
    // It presses itself together like a spring, and the strap bulges.
    windup: {
      pose: {
        ...SHUT,
        farBoot: { x: -14, y: 14, tall: -0.38 },
        nearBoot: { x: 14, y: 14, tall: -0.38 },
        low: { y: 14, wide: 0.12, tall: -0.12 },
        middle: { tall: -0.16, x: 7 },
        top: { tall: -0.18, x: -9, turn: 0.05 },
        strap: { tall: -0.12, wide: 0.35 },
        tongue: { wide: -0.2 },
      },
      steps: 36,
      ease: creep,
    },
    // In the air it comes apart as far as the strap lets it.
    strike: {
      pose: {
        ...SHUT,
        all: { turn: 0.04 },
        farBoot: { turn: 0.55, y: -20, tall: -0.2 },
        nearBoot: { turn: -0.3, y: -20, tall: -0.2 },
        low: { y: 22, turn: 0.04 },
        middle: { y: -14, turn: -0.09 },
        top: { y: 0, turn: -0.05 },
        strap: { tall: 0.12, wide: -0.2 },
        teeth: {},
        lowTeeth: {},
      },
      steps: 6,
    },
    rest: {
      pose: {
        ...SHUT,
        farBoot: { x: -16, turn: 0.7, y: 4 },
        nearBoot: { x: 16, turn: -0.7, y: 4 },
        low: { y: 20, tall: -0.05 },
        middle: { x: 10, turn: 0.05 },
        top: { x: -16, turn: -0.09, tall: -0.05 },
        strap: { tall: -0.02, turn: -0.03 },
        tongue: { turn: 0.5 },
      },
      steps: 10,
      ease: easeOut,
    },
    // It opens at the top like a chest, and draws back what is going to bite.
    "windup snap": {
      pose: {
        ...SHUT,
        farBoot: { x: -10, turn: 0.1 },
        nearBoot: { x: 10, turn: -0.12 },
        low: { turn: -0.05 },
        middle: { x: -16, turn: -0.03 },
        top: { x: -9, turn: -0.265 },
        topTeeth: {},
        jawTeeth: {},
        throat: {},
        strap: { tall: 0.05, wide: 0.2, turn: -0.06 },
        tongue: { turn: -0.35 },
      },
      steps: 26,
      ease: creep,
    },
    // Out it goes, and shuts at the end of its way.
    "strike snap": {
      pose: {
        ...SHUT,
        farBoot: { x: -18, turn: 0.3 },
        nearBoot: { x: 4 },
        low: { turn: 0.05, x: 5 },
        middle: { x: -10, y: 18, turn: 0.03, wide: 0.04, tall: -0.05 },
        top: { x: 2, y: 4, turn: -0.05 },
        topTeeth: {},
        jawTeeth: {},
        bellows: { tall: -0.2 },
        gape: { tall: -0.9 },
        strap: { tall: -0.62 },
        tongue: { turn: -0.5, wide: -0.4 },
      },
      steps: 4,
    },
    // There it lies, with its tongue hanging out.
    "rest snap": {
      pose: {
        ...SHUT,
        farBoot: { x: -8, turn: 0.2 },
        nearBoot: { x: 8, turn: -0.1 },
        low: { y: 4, tall: -0.05, turn: 0.03 },
        middle: { x: -14, y: 22, turn: 0.09 },
        top: { x: -8, turn: 0.04 },
        bellows: { tall: -0.25, turn: 0.06 },
        gape: { tall: -0.9 },
        strap: { tall: -0.62 },
        tongue: { turn: 0.55, x: -8 },
      },
      steps: 12,
      ease: overshoot,
    },
  },
  stirs({ foe, time, walked }) {
    const { mood, moodSteps, attack } = foe
    const step = Math.sin(walked / 9) * 0.45
    const breath = Math.sin(time * 0.08)
    const isCalm = mood === "idle"
    const pant = mood === "rest" ? Math.sin(time * 0.18) * 0.03 : 0
    /** In the air its covers flap, and its boots kick. */
    const flap =
      mood === "strike" && attack !== "snap" ? Math.sin(moodSteps * 0.42) : 0
    // Before it slams down, all of it shakes, more and more, and its covers gape.
    const isSlam = attack === ASK && mood === "windup"
    const rage = isSlam ? Math.min(1, moodSteps / 40) : 0
    const shake = Math.sin(moodSteps * 1.3) * rage
    const out = snapOf(foe)
    // It licks its lips now and then.
    const lick = isCalm ? Math.max(0, Math.sin(time * 0.05)) ** 8 : 0
    return {
      all: { x: shake * 7, turn: shake * 0.04 },
      farBoot: { turn: step + flap * 0.35 },
      nearBoot: { turn: -step - flap * 0.35 },
      low: {
        y: isCalm ? Math.abs(step) * -10 : 0,
        turn: isCalm ? step * 0.08 : 0,
      },
      // It mutters: the books shift against each other.
      middle: {
        x: (isCalm ? breath * 5 : 0) + out * SNAPS_BY,
        y: isCalm ? -2 - breath * 2 : flap * 5,
        turn: flap * 0.05 + (isCalm ? step * 0.12 : 0),
      },
      top: {
        x: isCalm ? -breath * 6 : 0,
        tall: pant,
        turn:
          breath * (isCalm ? 0.035 : 0.015) -
          flap * 0.07 +
          rage * 0.1 -
          lick * 0.09,
        y: -rage * 16 - lick * 3,
      },
      bellows: { wide: out * 1.1 },
      tongue: { wide: lick * 0.25 },
    }
  },
  glow: { color: "#4a8a4a", floor: "#c8e87a" },
  splinters: [LEAF, PLUM, PAPER, GOLD, LEAF_HIGH],
}
