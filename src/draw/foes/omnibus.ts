import { ASK } from "@/src/sim/foes/ask"
import type { Glass, Shape } from "../glass/paintPart"
import { easeOut, creep } from "../pose"
import type { FoeGlass } from "./figure"
import { eyes, NIGHT } from "./pieces"

const PURPLE = "#8a4fc0"
const TEAL = "#23a59a"
const ORANGE = "#e8783a"
const PAPER = ["#fff0c4", "#ffe2a0"]
const GOLD = "#ffcf4a"
const RED = "#e0385a"

/** A closed book from its foot up: the spine is behind, the pages in front. */
const tome = (width: number, height: number, color: string): Shape[] => {
  const left = -width / 2
  return [
    {
      points: [
        left + 6,
        -height,
        left + width,
        -height,
        left + width,
        0,
        left + 6,
        0,
        left - 3,
        -height / 2,
      ],
      colors: [color],
      isSharp: true,
      cut: (x) => (x < left + 16 ? 0 : x < 10 ? 1 : 2),
    },
    {
      points: [
        left + 28,
        -height + 13,
        left + width + 3,
        -height + 13,
        left + width - 4,
        -height / 2,
        left + width + 3,
        -13,
        left + 28,
        -13,
      ],
      colors: PAPER,
      isSharp: true,
      outer: 3,
      inner: 1.8,
      cut: (_, y) => Math.floor(y / 7),
    },
    {
      points: [
        left + 12,
        -height + 4,
        left + 20,
        -height + 4,
        left + 20,
        -4,
        left + 12,
        -4,
      ],
      colors: [GOLD],
      isSharp: true,
      outer: 2.4,
      light: 1.2,
    },
  ]
}

const teeth = (from: number, count: number, way: 1 | -1): Shape[] =>
  Array.from({ length: count }, (_, i) => {
    const x = from + i * 20
    return {
      points: [x, way * -4, x + 18, way * -4, x + 9, way * 15],
      colors: ["#ffffff"],
      isSharp: true,
      light: 1.1,
      outer: 3,
    }
  })

const boot: Glass = [
  {
    points: [-12, -10, 12, -10, 13, 16, 26, 26, 27, 38, -13, 38, -13, 16],
    colors: ["#7a3f2a"],
    cut: (_, y) => (y < 12 ? 0 : 1),
  },
]

const EYES = {
  at: [
    [8, -15],
    [46, -15],
  ],
  size: 18,
} as const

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
      glass: tome(152, 42, PURPLE),
    },
    gape: {
      on: "low",
      at: [0, -42],
      isBehind: true,
      glass: [
        {
          points: [-50, 6, 62, 6, 62, -30, -50, -30],
          colors: ["#5a1450"],
          isSharp: true,
          light: 0.5,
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
      glass: tome(134, 36, TEAL),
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
      glass: tome(146, 42, ORANGE),
    },
    bookmark: {
      on: "top",
      at: [-60, -20],
      isBehind: true,
      late: 0.22,
      bends: [2.5, 1.9, 1.7, 1.6],
      glass: [
        {
          points: [0, -9, 24, -9, 52, -10, 43, 0, 52, 10, 24, 9, 0, 9],
          colors: [RED],
          isSharp: true,
          cut: (x) => Math.floor(x / 14),
        },
      ],
    },
    eyes: {
      on: "top",
      at: [0, -42],
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "wide"),
        rest: eyes(EYES, "tired"),
      },
    },
    strap: {
      on: "low",
      at: [-32, 3],
      glass: [
        {
          points: [-10, 0, 10, 0, 10, -124, -10, -124],
          colors: ["#8a4a30"],
          isSharp: true,
          cut: (_, y) => Math.floor(y / 32),
        },
        {
          points: [-17, -46, 17, -46, 17, -78, -17, -78],
          colors: [GOLD],
          isSharp: true,
          light: 1.15,
        },
        {
          points: [-7, -55, 7, -55, 7, -69, -7, -69],
          colors: [NIGHT],
          isSharp: true,
          light: 0.4,
          outer: 2,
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
  splinters: [PURPLE, TEAL, ORANGE, PAPER[0], GOLD],
}
