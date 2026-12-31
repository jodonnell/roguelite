import { line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut } from "../pose"

/*
 * The Tollcrab has made its bell ready for a guest: there is a window in it now, with a
 * lamp behind and curtains before it.
 */

const LAMPLIGHT = "#ffd45a"
const PLUM = "#8c2c6a"
const WOOD = "#7a3a24"

/** An arched window, about the middle of its sill. It is on the bell and in the air. */
export const guestWindow: Glass = [
  {
    points: [
      -37, 5, -37, -36, -29, -56, -12, -67, 12, -67, 29, -56, 37, -36, 37, 5,
    ],
    colors: [WOOD],
    outer: 5,
    painted: { deep: "#3a1430", high: "#ffb060", round: 8 },
  },
  {
    points: [
      -28, -2, -28, -34, -21, -49, -9, -57, 9, -57, 21, -49, 28, -34, 28, -2,
    ],
    colors: [LAMPLIGHT, "#ffe79a"],
    light: 1.75,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -28 ? 1 : 0),
    inner: 3.4,
    outer: 2.5,
  },
  // They are drawn aside, as somebody is expected.
  ...([-1, 1] as const).map((way) => ({
    points: [
      28 * way,
      -36,
      22 * way,
      -50,
      10 * way,
      -57,
      3 * way,
      -57,
      8 * way,
      -38,
      20 * way,
      -24,
      17 * way,
      -2,
      28 * way,
      -2,
    ],
    colors: [PLUM],
    light: 1.1,
    outer: 3,
    painted: {
      deep: "#3a0c4a",
      high: "#ff9ac0",
      round: 8,
      strokes: [
        line([14 * way, -52, 21 * way, -34, 24 * way, -22], 2.4, {
          strength: 0.7,
        }),
        wash([25 * way, -20, 23 * way, -4], 5, 0.5),
      ],
    },
  })),
  {
    points: [-44, 1, 44, 1, 41, 12, -41, 12],
    colors: ["#f2b63a"],
    outer: 4,
    painted: { deep: "#8a3a2c", high: "#fff0a0", round: 5 },
  },
]

/** The loop on top of the bell. Without it, it would be a hat. */
export const loop: Glass = [
  {
    points: [
      -26, 8, -32, -18, -18, -42, 0, -49, 18, -42, 32, -18, 26, 8, 12, 8, 16,
      -16, 9, -28, 0, -31, -9, -28, -16, -16, -12, 8,
    ],
    colors: ["#f2b63a"],
    outer: 6.5,
    painted: { deep: "#8a3a2c", high: "#fff0a0" },
  },
]

/** It heaves the bell up on one side, to put it over somebody else. */
export const THROWING = {
  pose: {
    body: { y: 18, turn: -0.05 },
    bell: { y: -84, turn: -0.3, x: -14, tall: -0.04 },
    curl: { tall: 0.1 },
    clapper: { y: 6 },
    farStalk: { turn: 0.1 },
    nearStalk: { turn: 0.25 },
    frontPincer: { turn: -0.5 },
    backPincer: { turn: 0.5 },
  },
  steps: 46,
  ease: creep,
}
/** Off it is. It looks after it, and feels a draught. */
export const THROWN = {
  pose: {
    body: { y: 2, tall: 0.04 },
    curl: { tall: 0.06 },
    farStalk: { turn: 0.35 },
    nearStalk: { turn: 0.6 },
    frontPincer: { turn: -0.8 },
    backPincer: { turn: 0.8 },
  },
  steps: 5,
  ease: easeOut,
}
/** With nothing on, it holds its claws before itself, and runs. */
export const FETCHING = {
  pose: {
    body: { y: 8, x: 6 },
    curl: { tall: -0.08 },
    farStalk: { turn: -0.7 },
    nearStalk: { turn: -0.5 },
    frontPincer: { turn: 0.1 },
    backPincer: { turn: -0.1 },
  },
  steps: 5,
}
