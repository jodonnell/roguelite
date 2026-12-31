import type { Glass } from "../glass/paintPart"
import { easeOut, creep } from "../pose"
import type { FoeGlass } from "./figure"
import { eyes, NIGHT } from "./pieces"

const CREAM = "#ffe08a"
const AMBER = "#ffbe5a"
const RUST = "#e8783a"
const BROWN = "#8a4a30"

/** One half of a folded sheet, that lies along the x axis. */
const half = (way: 1 | -1, color: string): Glass => [
  {
    points: [0, -46, way * 52, -50, way * 58, -40, way * 54, 0, 0, 0],
    colors: [color],
    isSharp: true,
    cut: (_, y) => (y < -24 ? 0 : 1),
    outer: 6.5,
  },
  ...[-34, -14].map((y) => ({
    points: [way * 14, y, way * 44, y - 1, way * 44, y + 5, way * 14, y + 6],
    colors: [RUST],
    isSharp: true,
    outer: 1.6,
    light: 0.8,
  })),
]

const leg: Glass = [
  {
    points: [-5, -4, 6, -4, 6, 10, 14, 16, 13, 22, -6, 22],
    colors: [BROWN],
    isSharp: true,
    outer: 4.4,
  },
]

const EYES = {
  at: [
    [8, -40],
    [33, -42],
  ],
  size: 11,
} as const

/** A loose page that hops after whoever tore it out. */
export const leaflet: FoeGlass = {
  scale: 0.6,
  trick: ["corner"],
  parts: {
    farLeg: { at: [-14, -22], glass: leg },
    nearLeg: { at: [10, -22], glass: leg },
    page: { at: [0, -14] },
    left: { on: "page", late: 0.3, points: Math.PI, glass: half(-1, AMBER) },
    right: { on: "page", late: 0.15, points: 0, glass: half(1, CREAM) },
    corner: {
      on: "left",
      at: [-54, -44],
      late: 0.2,
      points: -2.2,
      glass: [
        {
          points: [6, 2, 4, -12, -7, -10, -4, 6],
          colors: ["#fff8e4"],
          isSharp: true,
        },
      ],
    },
    eyes: {
      on: "page",
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "wide"),
        rest: eyes(EYES, "tired"),
      },
    },
    mouth: {
      on: "page",
      at: [20, -14],
      looks: {
        idle: [
          {
            points: [-7, -3, 0, 1, 7, -3, 7, 0, 0, 5, -7, 0],
            colors: [NIGHT],
            isSharp: true,
            outer: 1.6,
            light: 0.4,
          },
        ],
        windup: [
          {
            points: [-14, 5, -9, -6, 9, -7, 15, 4, 8, 8, -7, 9],
            colors: ["#ffffff"],
            outer: 3.4,
            cut: (x) => Math.floor(x / 7),
          },
        ],
        strike: [
          {
            points: [-10, -6, 10, -7, 9, 9, 0, 14, -8, 9],
            colors: ["#5a1450"],
            outer: 3.4,
          },
        ],
      },
    },
  },
  poses: {
    idle: { pose: { left: { turn: 0.32 }, right: { turn: -0.32 } } },
    // It folds itself up as tight as it can.
    windup: {
      pose: {
        page: { y: 8, tall: 0.06 },
        left: { turn: 1.02 },
        right: { turn: -0.86 },
        eyes: { x: -10, y: -4 },
        mouth: { x: -8, y: -4 },
        farLeg: { x: -4, tall: -0.3, y: 6 },
        nearLeg: { x: 4, tall: -0.3, y: 6 },
      },
      steps: 26,
      ease: creep,
    },
    // And flies as flat as a kite.
    strike: {
      pose: {
        page: { turn: -0.1, y: -4, x: 4 },
        left: { turn: -0.1, wide: -0.08 },
        right: { turn: 0.1, wide: -0.06 },
        farLeg: { turn: 0.9, y: -4 },
        nearLeg: { turn: 0.6, y: -4 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        page: { y: 12 },
        left: { turn: -0.06, wide: -0.08 },
        right: { turn: 0.12 },
        eyes: { y: 6 },
        mouth: { y: 4 },
        farLeg: { turn: 1.1, x: -8, y: 12 },
        nearLeg: { turn: -1.1, x: 8, y: 12 },
      },
      steps: 9,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, isGrounded }, time, down }) {
    const flutter = Math.sin(time * (isGrounded ? 0.12 : 0.9))
    const much = mood === "windup" ? 0.02 : isGrounded ? 0.07 : 0.16
    return {
      page: {
        y: mood === "idle" ? Math.abs(Math.sin(time * 0.12)) * -4 : 0,
        // It points where it flies.
        turn: mood === "strike" ? down * 0.022 : 0,
      },
      left: { turn: flutter * much },
      right: { turn: -flutter * much },
    }
  },
  splinters: [CREAM, AMBER, "#ffffff", RUST],
}
