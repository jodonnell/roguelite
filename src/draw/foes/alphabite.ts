import { letterOf } from "@/src/sim/foes/alphabite"
import { line, round, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { mouthAt } from "./pieces"

const INK = "#3c4cc0"
const INK_HIGH = "#b8d4ff"
const INK_DEEP = "#1a1260"
const PAPER = "#ffeec0"

/** One fat stroke of a pen. */
const inked = (points: readonly number[]): Glass => [
  {
    points: [...points],
    colors: [INK],
    isSharp: true,
    light: 1,
    outer: 6,
    painted: {
      deep: INK_DEEP,
      high: INK_HIGH,
      round: 12,
      strokes: [wash([-20, -4, 0, -2, 20, -4], 9, 0.5)],
    },
  },
]

// prettier-ignore
const LETTERS = {
  a: inked([
    -37, 0, -33, -9, -12, -62, 12, -62, 33, -9, 37, 0, 14, 0, 11, -10, -11, -10,
    -14, 0,
  ]),
  b: inked([
    -30, 0, -26, -8, -26, -54, -30, -62, 10, -62, 25, -53, 25, -39, 16, -32,
    31, -22, 31, -9, 16, 0,
  ]),
  i: inked([-23, 0, -13, -8, -13, -28, -20, -37, 13, -37, 13, -8, 23, 0]),
}

const EYES = {
  a: [[0, -32, 10.5]],
  b: [
    [-1, -46, 8.5],
    [3, -17, 9.5],
  ],
  i: [[0, 0, 11]],
} as const
const LOOKS = {
  idle: "wide",
  windup: "angry",
  strike: "angry",
  rest: "dazed",
} as const satisfies Record<string, Look>
type Letter = keyof typeof LETTERS
type Mood = keyof typeof LOOKS

const eyesOf = (letter: Letter, mood: Mood): Glass =>
  EYES[letter].flatMap(([x, y, size]) =>
    lamps(
      { at: [[x, y]], size, color: "#ffc83a", high: "#fffbd0" },
      LOOKS[mood],
      mood === "windup" || mood === "strike",
    ),
  )
/** Each letter has eyes of its own, in the holes that letters have. */
const eyes = (letters: readonly Letter[]) => {
  const moods = Object.keys(LOOKS) as Mood[]
  return Object.fromEntries([
    ["idle", eyesOf(letters[0], "idle")],
    ...letters.flatMap((letter) =>
      moods.map((mood) => [`${letter} ${mood}`, eyesOf(letter, mood)] as const),
    ),
  ]) as Record<string, Glass>
}

const leg: Glass = [
  {
    points: [-5, -5, 5, -5, 5, 5, 14, 7, 14, 13, -6, 13],
    colors: [INK_DEEP],
    outer: 4,
    painted: { deep: INK_DEEP, high: INK_HIGH },
  },
]
const mouth = mouthAt(3, -5)

/** A letter that ran away from its word. */
export const alphabite: FoeGlass = {
  scale: 0.56,
  parts: {
    farLeg: { at: [-16, -13], glass: leg },
    nearLeg: { at: [12, -13], glass: leg },
    letter: {
      at: [0, -12],
      late: 0.12,
      looks: { idle: LETTERS.a, ...LETTERS },
      wears: letterOf,
    },
    eyes: {
      on: "letter",
      blinks: true,
      looks: eyes(["a", "b"]),
      wears: (foe) =>
        letterOf(foe) === "i" ? undefined : `${letterOf(foe)} ${foe.mood}`,
    },
    // The dot of an i is its head, and has never been fastened to it.
    dot: {
      on: "letter",
      at: [0, -55],
      late: 0.3,
      hops: 0.9,
      looks: {
        idle: [
          {
            points: round(0, 0, 16),
            colors: [INK],
            outer: 6,
            painted: {
              deep: INK_DEEP,
              high: INK_HIGH,
              round: 9,
              strokes: [line([6, -11, 12, -4], 3, { paint: "light" })],
            },
          },
        ],
      },
      wears: (foe) => (letterOf(foe) === "i" ? "idle" : undefined),
    },
    dotEye: {
      on: "dot",
      blinks: true,
      looks: eyes(["i"]),
      wears: (foe) => (letterOf(foe) === "i" ? `i ${foe.mood}` : undefined),
    },
    mouth: {
      on: "letter",
      looks: {
        idle: mouth(4, 2),
        windup: mouth(7, 3),
        strike: mouth(11, 7),
        rest: mouth(5, 3),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // It gets as flat as if it were being printed.
    windup: {
      pose: {
        letter: { tall: -0.34, wide: 0.2, y: 4, turn: -0.12 },
        farLeg: { x: -6, tall: -0.3, y: 4 },
        nearLeg: { x: 6, tall: -0.3, y: 4 },
      },
      steps: 34,
      ease: creep,
    },
    strike: {
      pose: {
        letter: { tall: 0.12, wide: -0.1, turn: 0.3 },
        farLeg: { turn: 0.9 },
        nearLeg: { turn: 0.7 },
      },
      steps: 4,
      ease: overshoot,
    },
    // It has landed on its nose.
    rest: {
      pose: {
        letter: { turn: 0.5, x: 2, y: 2, tall: -0.1 },
        farLeg: { turn: 0.8, x: -4 },
        nearLeg: { turn: -0.8, x: 4 },
      },
      steps: 7,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood }, time, walked }) {
    const isCalm = mood === "idle"
    // Far too many steps for so little way.
    const step = isCalm ? Math.sin(walked / 4) : 0
    const fidget = isCalm ? Math.sin(time * 0.16) * 0.05 : 0
    const daze = mood === "rest" ? Math.sin(time * 0.2) * 0.08 : 0
    return {
      letter: { y: -Math.abs(step) * 9, turn: step * 0.16 + fidget + daze },
      farLeg: { turn: step },
      nearLeg: { turn: -step },
    }
  },
  glow: { color: "#5a7af0", floor: "#a8c8ff" },
  splinters: [INK, INK_HIGH, INK_DEEP, PAPER],
}
