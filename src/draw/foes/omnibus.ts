import { ASK } from "@/src/sim/foes/ask"
import { between, line, ring, spot, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeOut } from "../pose"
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

const boot: Glass = [
  {
    points: [-12, -10, 12, -10, 13, 14, 26, 24, 27, 38, -13, 38, -14, 16],
    colors: [LEATHER],
    light: 1.1,
    painted: {
      ...leather,
      strokes: [
        wash([-12, -4, 12, -4], 14, 0.6),
        line([-13, 32, 26, 32], 3, { width: [3], strength: 0.7 }),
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

/** Three old books bound up in one strap, that go everywhere together. */
export const omnibus: FoeGlass = {
  scale: 0.61,
  trick: ["strap"],
  parts: {
    farBoot: { at: [-34, -38], glass: boot },
    nearBoot: { at: [22, -38], glass: boot },
    low: {
      at: [0, -28],
      hops: 0.2,
      glass: tome(152, 42, LEAF, leaf),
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
    middle: {
      on: "low",
      at: [5, -42],
      hops: 0.45,
      late: 0.1,
      glass: tome(134, 36, PLUM, plum),
    },
    teeth: {
      on: "middle",
      isBehind: true,
      glass: teeth(-26, 5, 1),
    },
    top: {
      on: "middle",
      at: [-4, -36],
      hops: 0.7,
      late: 0.15,
      glass: tome(146, 42, LEAF, leaf),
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
      blinks: true,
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
              spot(ring(0, y, 2.8).slice(0, 24), "ink"),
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
    idle: { pose: { teeth: { y: -10 }, lowTeeth: { y: 10 } } },
    // It presses itself together like a spring, and the strap bulges.
    windup: {
      pose: {
        farBoot: { x: -14, y: 14, tall: -0.38 },
        nearBoot: { x: 14, y: 14, tall: -0.38 },
        low: { y: 14, wide: 0.12, tall: -0.12 },
        middle: { tall: -0.16, x: 7 },
        top: { tall: -0.18, x: -9, turn: 0.05 },
        strap: { tall: -0.12, wide: 0.35 },
        teeth: { y: -10 },
        lowTeeth: { y: 10 },
      },
      steps: 36,
      ease: creep,
    },
    // In the air it comes apart as far as the strap lets it.
    strike: {
      pose: {
        all: { turn: 0.04 },
        farBoot: { turn: 0.55, y: -20, tall: -0.2 },
        nearBoot: { turn: -0.3, y: -20, tall: -0.2 },
        low: { y: 22, turn: 0.04 },
        middle: { y: -12, turn: -0.08 },
        top: { y: 0, turn: -0.05 },
        strap: { tall: 0.12, wide: -0.2 },
      },
      steps: 6,
    },
    rest: {
      pose: {
        farBoot: { x: -16, turn: 0.7, y: 4 },
        nearBoot: { x: 16, turn: -0.7, y: 4 },
        low: { y: 20, tall: -0.05 },
        middle: { x: 10, turn: 0.05 },
        top: { x: -16, turn: -0.09, tall: -0.05 },
        strap: { tall: -0.02, turn: -0.03 },
        teeth: { y: -10 },
        lowTeeth: { y: 10 },
      },
      steps: 10,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time, walked }) {
    const step = Math.sin(walked / 9) * 0.35
    const breath = Math.sin(time * 0.08)
    const isCalm = mood === "idle"
    const pant = mood === "rest" ? Math.sin(time * 0.18) * 0.03 : 0
    /** In the air its covers flap, and its boots kick. */
    const flap = mood === "strike" ? Math.sin(moodSteps * 0.42) : 0
    // Before it slams down, all of it shakes, more and more, and its covers gape.
    const isSlam = attack === ASK && mood === "windup"
    const rage = isSlam ? Math.min(1, moodSteps / 40) : 0
    const shake = Math.sin(moodSteps * 1.3) * rage
    return {
      all: { x: shake * 7, turn: shake * 0.04 },
      farBoot: { turn: step + flap * 0.35 },
      nearBoot: { turn: -step - flap * 0.35 },
      // It mutters: the books shift against each other.
      middle: {
        x: isCalm ? breath * 3 : 0,
        y: isCalm ? -2 - breath * 2 : flap * 5,
        turn: flap * 0.05,
      },
      top: {
        x: isCalm ? -breath * 4 : 0,
        tall: pant,
        turn: breath * 0.015 - flap * 0.07 + rage * 0.1,
        y: -rage * 16,
      },
    }
  },
  glow: { color: "#4a8a4a", floor: "#c8e87a" },
  splinters: [LEAF, PLUM, PAPER, GOLD, LEAF_HIGH],
}
