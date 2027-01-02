import { line, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { easeOut, creep } from "../pose"
import type { FoeGlass } from "./figure"
import { NO_LEAD } from "./pieces"

const CREAM = "#f6d890"
const CREAM_HIGH = "#fffae0"
const CREAM_DEEP = "#b0603e"
const AMBER = "#e8a04a"
const AMBER_HIGH = "#ffe8a0"
const AMBER_DEEP = "#8a3450"
const INK = "#3a1c78"

/** A tongue of fire that stands on 0, 0. */
const flame = (high: number, wide: number): Glass => [
  {
    points: [
      -wide,
      2,
      -wide * 1.1,
      -high * 0.3,
      -wide * 0.3,
      -high * 0.62,
      wide * 0.1,
      -high,
      wide * 0.6,
      -high * 0.55,
      wide * 1.1,
      -high * 0.28,
      wide,
      2,
    ],
    colors: ["#ff9a1e"],
    light: 1.75,
    outer: NO_LEAD,
    painted: {
      deep: "#ff6a0a",
      high: "#ffe04a",
      relief: 0.6,
      strokes: [wash([0, 0, 0, -high * 0.45], wide, 0.9, "#fff0a0")],
    },
  },
]

/** Where a page has burnt away, from its upper edge down. */
const charred = (points: readonly number[]): Glass => [
  {
    points,
    colors: ["#2a1420"],
    light: 0.55,
    outer: NO_LEAD,
    painted: {
      high: "#7a3a2a",
      strokes: [line(points.slice(4), 2.6, { width: [2.6], paint: "#ff9a2e" })],
    },
  },
]

const eyesIn = (look: Look, pupil?: string): Glass =>
  ([1, -1] as const).flatMap((inward) =>
    lampEye(
      {
        x: 8 - inward * 17,
        y: -2,
        size: 15,
        color: "#ffc23a",
        high: "#fff8c0",
        inward,
        pupil,
      },
      look,
    ),
  )

const GONE = { tall: -1, wide: -1 }
/** None of its fire is seen until it burns. */
const UNBURNT = {
  leftChar: GONE,
  rightChar: GONE,
  leftFlame: GONE,
  middleFlame: GONE,
  rightFlame: GONE,
}

/** One half of a sheet, from the fold at 0, 0 outward: it is a wing as well. */
const half = (
  way: 1 | -1,
  color: string,
  deep: string,
  high: string,
): Glass => [
  {
    points: [0, -12, 30, -24, 78, -22, 70, -4, 80, 18, 34, 22, 0, 14].map(
      (at, i) => (i % 2 ? at : at * way),
    ),
    colors: [color],
    isSharp: true,
    light: 1.16,
    outer: 9,
    painted: {
      deep,
      high,
      round: 16,
      relief: 0.6,
      grain: 0,
      strokes: [
        // One crease, as of something that was folded in class.
        line([way * 8, 2, way * 42, -2, way * 68, -14], 4, { strength: 0.5 }),
        wash([way * 4, -10, way * 6, 14], 12, 0.4),
      ],
    },
  },
]

/** A page folded like a bird, no larger than a hand. There is never only one. */
export const leaflet: FoeGlass = {
  scale: 0.36,
  trick: ["corner"],
  parts: {
    page: { at: [0, -30] },
    left: {
      on: "page",
      at: [-4, 0],
      late: 0.25,
      points: Math.PI,
      glass: half(-1, AMBER, AMBER_DEEP, AMBER_HIGH),
    },
    corner: {
      on: "left",
      at: [-72, -14],
      late: 0.2,
      points: -2.2,
      glass: [
        {
          points: [22, -8, -8, -20, -2, 14],
          colors: ["#fff0c0"],
          isSharp: true,
          outer: 7,
          painted: { deep: AMBER_DEEP, high: "#fffbe8" },
        },
      ],
    },
    right: {
      on: "page",
      at: [4, 0],
      late: 0.15,
      points: 0,
      glass: half(1, CREAM, CREAM_DEEP, CREAM_HIGH),
    },
    // Where it is folded there is a beak, and behind that all of its wits.
    blot: {
      on: "page",
      glass: [
        {
          points: [
            -26, -8, -14, -24, 8, -28, 30, -22, 42, -2, 24, 18, 6, 30, -12, 18,
          ],
          colors: [CREAM],
          light: 1.25,
          outer: 8,
          painted: { deep: CREAM_DEEP, high: CREAM_HIGH, round: 14, grain: 0 },
        },
      ],
    },
    eyes: {
      on: "blot",
      blinks: true,
      looks: {
        idle: eyesIn("calm"),
        windup: eyesIn("angry", "#e81c10"),
        strike: eyesIn("wide", "#e81c10"),
        rest: eyesIn("tired"),
      },
    },
    // Its edges go first, once it burns.
    leftChar: {
      on: "left",
      at: [-52, -20],
      glass: charred([
        -26, -5, 28, -3, 22, 7, 12, 4, 4, 14, -6, 6, -14, 17, -27, 13,
      ]),
    },
    rightChar: {
      on: "right",
      at: [52, -20],
      glass: charred([
        -28, -4, 29, -6, 28, 12, 20, 6, 13, 9, 2, 3, -10, 8, -20, 3,
      ]),
    },
    leftFlame: {
      on: "left",
      at: [-46, -18],
      late: 0.4,
      light: "#ff9a2e",
      glass: flame(64, 19),
    },
    middleFlame: {
      on: "page",
      at: [0, -22],
      late: 0.4,
      light: "#ff9a2e",
      glass: flame(84, 23),
    },
    rightFlame: {
      on: "right",
      at: [46, -18],
      late: 0.4,
      light: "#ff9a2e",
      glass: flame(56, 17),
    },
  },
  poses: {
    // Like a bird on a sill, with its wings half open.
    idle: {
      pose: {
        ...UNBURNT,
        left: { turn: 0.62 },
        right: { turn: -0.62 },
      },
      steps: 8,
    },
    // It presses itself flat on the floor, like a spring.
    windup: {
      pose: {
        ...UNBURNT,
        page: { y: 8, tall: -0.2, wide: 0.06 },
        left: { turn: -0.24 },
        right: { turn: 0.24 },
      },
      steps: 20,
      ease: creep,
    },
    // And is off, folded as narrow as a dart.
    strike: {
      pose: {
        ...UNBURNT,
        page: { tall: 0.1, wide: -0.1 },
        left: { turn: 1.05 },
        right: { turn: -1.05 },
      },
      steps: 3,
    },
    // It has come down on its face, wide open.
    rest: {
      pose: {
        ...UNBURNT,
        page: { y: 14, tall: -0.3, turn: 0.12 },
        left: { turn: 0.06 },
        right: { turn: 0.1 },
      },
      steps: 7,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, isGrounded, alight }, time, down }) {
    // In the air it flaps as fast as it can, and there it hardly helps.
    const flap = Math.sin(time * (isGrounded ? 0.16 : 1.1))
    const much = { idle: 0.14, windup: 0, strike: 0.3, rest: 0.05 }[mood]
    const wide = isGrounded ? much : 0.45
    const shakes = mood === "windup" ? Math.sin(moodSteps * 1.5) * 0.06 : 0
    const isBurning = alight > 0
    /** Less and less is left of it. */
    const burnt = isBurning ? 1.25 - alight / 400 : 0
    const lick = (from: number) =>
      isBurning ? 1 + Math.sin(time * 0.5 + from) * 0.22 : 0
    const dance = isBurning && mood === "idle" ? Math.sin(time * 0.6) : 0
    // Now and then it looks at the one beside it.
    const looks = mood === "idle" ? Math.max(0, Math.sin(time * 0.037)) ** 8 : 0
    return {
      all: { x: dance * 3 },
      leftChar: { tall: burnt, wide: isBurning ? 1 : 0 },
      rightChar: { tall: burnt, wide: isBurning ? 1 : 0 },
      leftFlame: { tall: lick(0), wide: isBurning ? 1 : 0 },
      middleFlame: { tall: lick(2), wide: isBurning ? 1 : 0 },
      rightFlame: { tall: lick(4), wide: isBurning ? 1 : 0 },
      // It points where it flies.
      page: { turn: (mood === "strike" ? down * 0.022 : 0) - looks * 0.25 },
      left: { turn: flap * wide + shakes + dance * 0.3 },
      right: { turn: -flap * wide - shakes - dance * 0.3 },
    }
  },
  glow: { color: "#b88a3a", floor: "#ffd070" },
  splinters: [CREAM, AMBER, CREAM_HIGH, INK],
}
