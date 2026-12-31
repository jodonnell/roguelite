import { along, between, line, ring, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"

const CLOTH = "#f0905a"
const CLOTH_HIGH = "#ffe2a0"
const CLOTH_DEEP = "#7c2c66"
const CREAM = "#fbe8c4"
const TOE = "#2fa8a8"
const BRASS = "#eaa632"
const NIGHT = "#170b30"

const cloth = { deep: CLOTH_DEEP, high: CLOTH_HIGH }

/** The stripes behind its face: they are so wide. */
const STRIPE = 23

/** It lies along the x axis, from where it is sewn on to its toe. */
const tail: Glass = [
  {
    points: [
      -6, -37, 22, -36, 52, -31, 82, -27, 102, -23, 111, -8, 111, 8, 102, 23,
      82, 27, 52, 31, 22, 36, -6, 37,
    ],
    colors: [CREAM, CLOTH, CREAM, CLOTH, TOE],
    light: 1.25,
    outer: 5.5,
    inner: 3,
    cut: (x) => Math.max(0, Math.min(4, Math.floor(x / STRIPE))),
    painted: {
      ...cloth,
      round: 20,
      hatch: 0.08,
      grain: 0,
      strokes: [
        // Folds, from end to end.
        ...between(
          [0, -20, 40, -17, 84, -12],
          [0, 22, 40, 18, 84, 12],
          3,
          (points) => line(points, 3, { strength: 0.45 }),
        ),
        // Somebody has darned its toe, with love.
        ...along([90, -14, 100, 0, 92, 14], 4, (x, y) =>
          line([x - 5, y - 3, x + 5, y + 3], 2.6, {
            paint: "#fff3cc",
            width: [2.6],
          }),
        ),
      ],
    },
  },
]

/** The part with the face, whose left end the tail is sewn to. */
const cuff: Glass = [
  {
    points: [
      -6, -37, 18, -41, 44, -44, 66, -45, 70, 0, 66, 45, 44, 44, 18, 41, -6, 37,
      -10, 0,
    ],
    colors: [CLOTH],
    light: 1.3,
    outer: 6,
    painted: {
      ...cloth,
      round: 26,
      hatch: 0.1,
      strokes: [
        ...between([4, 24, 26, 28, 56, 31], [4, 34, 26, 38, 56, 41], 2, (p) =>
          line(p, 2.8, { strength: 0.5 }),
        ),
        wash([-2, -30, -4, 0, -2, 30], 13, 0.5),
      ],
    },
  },
]

/** The hoop that holds its mouth open. It is all mouth, from the front. */
const hoop: Glass = [
  {
    points: ellipse(0, 0, 17, 49, 26),
    colors: [BRASS],
    light: 1.35,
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

const eyesIn = (look: Look, pupil?: string): Glass => {
  const eye = { color: "#ffd04a", high: "#fffac8", dark: NIGHT, pupil }
  return [
    ...lampEye({ ...eye, x: 8, y: -10, size: 12, inward: 1 }, look),
    ...lampEye({ ...eye, x: 38, y: -10, size: 12, inward: -1 }, look),
  ]
}

const LEFT = Math.PI

/** A windsock that has come off its pole, and has never looked back. */
export const sockdolager: FoeGlass = {
  scale: 0.62,
  trick: ["hoop"],
  parts: {
    body: { at: [35, -54] },
    tail: {
      on: "body",
      at: [4, 0],
      late: 0.6,
      bends: [LEFT + 0.02, LEFT - 0.1, LEFT - 0.24, LEFT - 0.36],
      glass: tail,
    },
    cuff: { on: "body", glass: cuff },
    hoop: { on: "cuff", at: [68, 0], late: 0.06, glass: hoop },
    eyes: {
      on: "cuff",
      blinks: true,
      looks: {
        idle: eyesIn("tired"),
        windup: eyesIn("wide", "#e81c10"),
        strike: eyesIn("angry", "#e81c10"),
        rest: eyesIn("tired"),
        "rest empty": eyesIn("dazed"),
      },
    },
  },
  poses: {
    idle: { pose: { cuff: { tall: -0.08 }, tail: { tall: -0.14 } } },
    // Cheeks full, and more goes in.
    windup: {
      pose: {
        body: { turn: -0.1, x: -4 },
        cuff: { tall: 0.17, wide: -0.04 },
        hoop: { wide: 0.25, tall: 0.02 },
        tail: { tall: 0.24, turn: 0.32 },
        eyes: { y: -3 },
      },
      steps: 46,
      ease: creep,
    },
    strike: {
      pose: {
        body: { turn: 0.03, x: 3 },
        cuff: { tall: 0.04, wide: 0.05 },
        hoop: { wide: 0.5, tall: 0.1 },
        tail: { tall: 0.12, turn: 0.16 },
      },
      steps: 6,
      ease: overshoot,
    },
    // Nothing in it any more. It hangs from its own hoop.
    rest: {
      pose: {
        body: { turn: 0.16 },
        cuff: { tall: -0.2 },
        hoop: { tall: -0.06, wide: -0.1 },
        tail: { tall: -0.45, turn: -0.5 },
      },
      steps: 18,
      ease: easeOut,
    },
    "rest empty": {
      pose: {
        body: { turn: 0.1 },
        cuff: { tall: -0.34, wide: 0.03 },
        hoop: { tall: -0.2, wide: -0.2 },
        tail: { tall: -0.55, turn: -0.4 },
      },
      steps: 26,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time }) {
    const isLetGo = mood === "rest" && attack === "empty" && moodSteps < 48
    const flutter =
      mood === "strike"
        ? Math.sin(moodSteps * 0.9) * 0.16
        : isLetGo
          ? Math.sin(moodSteps * 1.4) * 0.3
          : Math.sin(time * 0.06) * 0.12
    // Round and round, until there is nothing left in it.
    const spin = isLetGo ? -(moodSteps / 48) * Math.PI * 2 : 0
    return {
      body: {
        turn: spin + (mood === "idle" ? Math.sin(time * 0.045) * 0.05 : 0),
      },
      tail: { turn: flutter },
      cuff: {
        tall: mood === "strike" ? Math.sin(moodSteps * 0.8) * 0.035 : 0,
      },
      hoop: { tall: isLetGo ? Math.sin(moodSteps * 1.9) * 0.14 : 0 },
    }
  },
  glow: { color: "#e8a060", floor: "#ffd0a0" },
  splinters: [CLOTH, CREAM, TOE, BRASS],
}
