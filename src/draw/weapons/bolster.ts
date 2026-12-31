import { MOST_DOWN } from "@/src/sim/weapons/ways/bolster"
import { alongLines, between, line, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { hold, holdBoth } from "../heroes/moves"
import type { Ease } from "../pose"
import type { WeaponLook } from "./weapon"

const LINEN = { deep: "#6a62a8", high: "#fffbe0" }
const IRON = { deep: "#1c1450", high: "#a8c4f4" }
const DOWN = ["#fff6dc", "#e4ecff", "#ffe9c4"]
const flop: Ease = (part) => 1 - (1 - part) ** 8

/** The corner that it is held by. */
const ear = (half: number): Shape => ({
  points: [-22, -9, -10, -13, 14, -8, 34, -half, 34, half, 14, 8, -12, 13],
  colors: ["#e4dcc8"],
  painted: {
    ...LINEN,
    round: 9,
    strokes: [line([-8, 0, 12, 0, 32, 0], 3)],
  },
})

/** The ticking, with a stripe for each of its seams. */
const sack = (points: readonly number[], half: number): Shape => ({
  points,
  colors: ["#f0e6cc", "#6f8fd0", "#f0e6cc", "#6f8fd0", "#f0e6cc"],
  light: 1.05,
  outer: 6,
  inner: 2.4,
  cut: (_, y) => {
    const at = y / half
    return at < -0.5 ? 0 : at < -0.24 ? 1 : at < 0.24 ? 2 : at < 0.5 ? 3 : 4
  },
  painted: {
    ...LINEN,
    round: half * 0.8,
    hatch: 0.08,
    strokes: [
      line([40, -half * 0.4, 52, 0, 40, half * 0.4], 3, { strength: 0.5 }),
      wash([140, -half * 0.6, 150, 0, 140, half * 0.6], 12, 0.4),
    ],
  },
})

/** The flat of it is seen from the side, and its handle on top. */
const iron = (x: number): Glass => [
  {
    points: [
      x - 40,
      -30,
      x - 34,
      -42,
      x + 2,
      -42,
      x + 8,
      -30,
      x + 8,
      -14,
      x,
      -14,
      x,
      -33,
      x - 32,
      -33,
      x - 32,
      -14,
      x - 40,
      -14,
    ],
    colors: ["#b06a3c"],
    isSharp: true,
    outer: 4,
    painted: { deep: "#4a1c3c", high: "#ffc890", round: 5 },
  },
  {
    points: [x - 56, -16, x + 14, -16, x + 32, -2, x + 44, 26, x - 56, 26],
    colors: ["#5a78b8"],
    isSharp: true,
    light: 1.1,
    outer: 6,
    painted: {
      ...IRON,
      round: 16,
      strokes: [
        line([x - 52, 15, x - 8, 15, x + 36, 15], 3, { width: [3] }),
        wash([x - 40, -6, x, -6, x + 20, 0], 9, 0.7, "light"),
      ],
    },
  },
]

const plump: Glass = [
  ear(16),
  sack(
    [
      26, -22, 50, -40, 90, -46, 138, -43, 162, -30, 170, -40, 168, -8, 170, 38,
      160, 30, 138, 43, 90, 46, 50, 40, 26, 22,
    ],
    44,
  ),
]
const flat: Glass = [
  ear(12),
  sack(
    [
      26, -14, 54, -22, 84, -20, 108, -32, 148, -34, 166, -22, 168, 2, 166, 30,
      138, 34, 108, 30, 80, 20, 52, 22, 26, 14,
    ],
    32,
  ),
]
/** All that is left of it: the iron, tied up in a rag. */
const bare: Glass = [
  {
    points: [
      -22, -9, -10, -13, 14, -7, 50, -9, 74, -18, 74, 20, 48, 10, 14, 8, -12,
      13,
    ],
    colors: ["#e4dcc8", "#6f8fd0"],
    inner: 2.4,
    cut: alongLines([10, 2, 40, 3, 74, 4]),
    painted: {
      ...LINEN,
      round: 8,
      strokes: between(
        [-6, -4, 34, -3, 70, -10],
        [-6, 6, 34, 6, 70, 12],
        3,
        (at) => line(at, 2.4, { strength: 0.7 }),
      ),
    },
  },
  ...iron(124),
]

/** Below this part of its down it is no longer plump. */
const FLAT = 0.6

/** From the best guest room. Somebody has hidden something in it. */
export const bolster: WeaponLook = {
  glass: plump,
  length: 168,
  stages: {
    of({ hero: { craft } }) {
      if (craft?.of !== "bolster" || craft.down > MOST_DOWN * FLAT) return 0
      return craft.down > 0 ? 1 : 2
    },
    all: [
      { glass: plump, length: 168 },
      { glass: flat, length: 168 },
      { glass: bare, length: 168 },
    ],
  },
  bladeLight: ["#fff6dc", "#c4d4ff", "#ffe9c4"],
  swings: [
    {
      windup: {
        lean: -0.2,
        tall: 1.03,
        bodyTurn: -0.18,
        ...holdBoth(-20, -114, -2.6),
      },
      cuts: [
        {
          lean: 0.18,
          tall: 0.92,
          bodyX: 14,
          bodyTurn: 0.14,
          ...hold(62, -70, 0),
          farHandX: 44,
          farHandY: -66,
        },
      ],
      ease: flop,
    },
  ],
  isInFront: true,
  carried: {
    standing: hold(38, -70, 0.95),
    moving: hold(26, -84, 2.5),
  },
  crafts: {
    puff({ x, y, force }, { burst }) {
      burst(
        { x, y },
        {
          count: 5 + Math.round(force * 12),
          colors: DOWN,
          speed: 6,
          vy: -3,
          gravity: 0.1,
          size: 24,
          life: 40,
          inFront: 4,
        },
      )
    },
    bare({ x, y }, { burst, ring, crack, shakeBy }) {
      const at = { x, y }
      burst(at, {
        count: 22,
        colors: DOWN,
        speed: 10,
        vy: -4,
        gravity: 0.12,
        size: 28,
        life: 50,
        inFront: 6,
      })
      ring(at, 130, ["#a8c4f4", "#5a78b8", "#fff6dc"], 18)
      crack(at, { reach: 90, colors: ["#a8c4f4", "#e4ecff"] })
      shakeBy(8)
    },
    plump({ x, y }, { burst }) {
      burst(
        { x, y },
        { count: 3, colors: DOWN, speed: 3, vy: -1, gravity: 0.05, size: 16 },
      )
    },
  },
}
