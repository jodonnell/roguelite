import { along, between, line, ring, round, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"

const CLOTH = "#e8742e"
const CLOTH_HIGH = "#ffd070"
const CLOTH_DEEP = "#7a1f62"
const CREAM = "#fbe8c4"
const BRASS = "#eaa632"
const NIGHT = "#170b30"

const cloth = { deep: CLOTH_DEEP, high: CLOTH_HIGH }
const wool = { deep: "#8a5aa0", high: "#fffae0" }

/** How far it is from its middle to its edge, at each place of its tail. */
const halfAt = (x: number) => 39 - x * 0.145
/** One ring of cloth, from here to there. It bulges a little, as wind is in it. */
const band = (from: number, to: number, color: string): Shape => {
  const middle = (from + to) / 2
  const [a, b, c] = [halfAt(from), halfAt(middle) + 1.5, halfAt(to)]
  return {
    points: [
      from,
      -a,
      middle,
      -b,
      to,
      -c,
      to + 4,
      0,
      to,
      c,
      middle,
      b,
      from,
      a,
    ],
    colors: [color],
    light: 1,
    outer: 5,
    painted: {
      ...(color === CLOTH ? cloth : wool),
      round: 20,
      relief: 1.1,
      hatch: 0.1,
      grain: 0,
      strokes: between(
        [from, -a * 0.5, to, -c * 0.5],
        [from, a * 0.55, to, c * 0.55],
        3,
        (points) => line(points, 2.6, { strength: 0.5 }),
      ),
    },
  }
}

/** It lies along the x axis, from where it is sewn on to its frayed end. */
const tail: Glass = [
  {
    // It was whole once. It has seen much weather.
    points: [
      140, -19, 156, -19, 172, -25, 163, -9, 178, -2, 165, 5, 174, 18, 156, 15,
      140, 19,
    ],
    colors: [CLOTH],
    light: 1,
    outer: 6,
    painted: { ...cloth, round: 12 },
  },
  band(106, 143, CREAM),
  band(71, 109, CLOTH),
  band(34, 74, CREAM),
  band(-6, 37, CLOTH),
]

/** The part with the face, whose left end the tail is sewn to. */
const cuff: Glass = [
  {
    points: [
      -6, -37, 18, -42, 44, -45, 66, -45, 70, 0, 66, 45, 44, 45, 18, 42, -6, 37,
      -10, 0,
    ],
    colors: [CLOTH],
    light: 1.02,
    outer: 6,
    painted: {
      ...cloth,
      round: 34,
      relief: 1.15,
      hatch: 0.12,
      strokes: [
        ...between([4, 26, 26, 30, 56, 33], [4, 34, 26, 39, 56, 41], 2, (p) =>
          line(p, 2.8, { strength: 0.5 }),
        ),
        wash([-2, -30, -4, 0, -2, 30], 13, 0.5),
        // The thread with which it is sewn to its hoop.
        ...along([59, -36, 62, 0, 59, 36], 8, (x, y) =>
          line([x - 5, y - 2, x + 4, y + 2], 2.8, {
            paint: "#fff0c0",
            width: [2.8],
          }),
        ),
      ],
    },
  },
]

/** A full cheek. Its whole profession is in there. */
const cheek: Glass = [
  {
    points: round(0, 0, 16, 14),
    colors: [CLOTH],
    light: 1.06,
    outer: 2,
    painted: {
      deep: "#c04a5a",
      high: CLOTH_HIGH,
      round: 14,
      strokes: [wash([-6, 3, 6, 3], 9, 0.4, "#ff7a8a")],
    },
  },
]

/** The hoop that holds its mouth open. It is all mouth, from the front. */
const hoop: Glass = [
  {
    points: ellipse(0, 0, 17, 49, 26),
    colors: [BRASS],
    light: 1.12,
    outer: 5.5,
    painted: { deep: "#7a3440", high: "#fff2a4", round: 7 },
  },
  {
    points: ellipse(2, 0, 8.5, 39, 22),
    colors: [NIGHT],
    light: 0.6,
    outer: 3.5,
    painted: {
      deep: "#0c0420",
      high: "#5a3a9a",
      round: 6,
      strokes: [wash(ring(0, 8, 4, 22).slice(0, 14), 5, 0.6, "#6a4ad0")],
    },
  },
]

const EYES = {
  at: [
    [6, -11],
    [39, -11],
  ],
  size: 13.5,
  color: "#ffd04a",
  high: "#fffac8",
  dark: NIGHT,
} as const

const LEFT = Math.PI

/** A windsock that has come off its pole, and has never looked back. */
export const sockdolager: FoeGlass = {
  scale: 0.88,
  trick: ["hoop"],
  gives: 0.35,
  parts: {
    body: { at: [72, -44] },
    tail: {
      on: "body",
      at: [4, 0],
      late: 0.3,
      bends: [-0.1, -0.16, -0.06, 0.06, 0.2, 0.34].map((by) => LEFT + by),
      glass: tail,
    },
    cuff: { on: "body", glass: cuff },
    cheek: { on: "cuff", at: [15, 20], late: 0.1, glass: cheek },
    hoop: { on: "cuff", at: [68, 0], late: 0.06, glass: hoop },
    eyes: {
      on: "cuff",
      blinks: true,
      looks: {
        idle: lamps(EYES, "tired"),
        windup: lamps(EYES, "wide", true),
        strike: lamps(EYES, "angry", true),
        rest: lamps(EYES, "tired"),
        "rest empty": lamps(EYES, "dazed"),
      },
    },
  },
  poses: {
    idle: { pose: { cuff: { tall: -0.08 }, tail: { tall: -0.14 } } },
    // Cheeks full, and more goes in.
    windup: {
      pose: {
        body: { turn: -0.05 },
        cuff: { tall: 0.17, wide: -0.04 },
        hoop: { wide: 0.25, tall: 0.02 },
        tail: { tall: 0.16, turn: 0.1 },
        cheek: { wide: 0.5, tall: 0.6, y: 2 },
        eyes: { y: -3 },
      },
      steps: 46,
      ease: creep,
    },
    strike: {
      pose: {
        body: { turn: 0.03 },
        cuff: { tall: 0.04, wide: 0.05 },
        hoop: { wide: 0.36, tall: 0.04 },
        cheek: { wide: 0.15, tall: -0.1, x: 5 },
        tail: { tall: 0.06, turn: 0.02 },
      },
      steps: 6,
      ease: overshoot,
    },
    // Nothing in it any more. It hangs from its own hoop.
    rest: {
      pose: {
        body: { turn: 0.1 },
        cuff: { tall: -0.2 },
        hoop: { tall: -0.06, wide: -0.1 },
        cheek: { wide: -0.25, tall: -0.3 },
        tail: { tall: -0.45, turn: -0.16, wide: -0.14 },
      },
      steps: 18,
      ease: easeOut,
    },
    "rest empty": {
      pose: {
        body: { turn: 0.06 },
        cuff: { tall: -0.34, wide: 0.03 },
        hoop: { tall: -0.2, wide: -0.2 },
        cheek: { wide: -0.35, tall: -0.45 },
        tail: { tall: -0.6, turn: -0.14, wide: -0.42 },
      },
      steps: 26,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time }) {
    const isLetGo = mood === "rest" && attack === "empty" && moodSteps < 48
    // It swims in the wind: what goes through it begins at its head.
    const flutter =
      mood === "strike"
        ? Math.sin(moodSteps * 0.9) * 0.1
        : isLetGo
          ? Math.sin(moodSteps * 1.3) * 0.22
          : Math.sin(time * 0.1) * (mood === "idle" ? 0.09 : 0.04)
    const idle = mood === "idle" ? Math.sin(time * 0.1 + 0.9) : 0
    return {
      body: {
        turn: idle * 0.04 + (isLetGo ? Math.sin(moodSteps * 0.8) * 0.1 : 0),
        y: idle * 2,
      },
      tail: { turn: flutter },
      cuff: {
        tall: mood === "strike" ? Math.sin(moodSteps * 0.8) * 0.035 : 0,
      },
      hoop: { tall: isLetGo ? Math.sin(moodSteps * 1.9) * 0.14 : 0 },
    }
  },
  glow: { color: "#e8a060", floor: "#ffd0a0" },
  splinters: [CLOTH, CREAM, BRASS],
}
