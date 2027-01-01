import type { RoomName } from "@/src/sim/rooms"
import { line, ring, spot } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"

/*
 * What others have left before the great door of a lord. It is on the floor beside
 * that, for a door at the right: 0, 0 is the middle of what lies there.
 */

const LEATHER = { deep: "#4a2430", high: "#f0c890", round: 10, hatch: 0.12 }
const STEEL = { deep: "#2c2a5c", high: "#e8f0ff", round: 10, hatch: 0.1 }
const PAPER = { deep: "#8a6a80", high: "#fffdf0", round: 8, hatch: 0.06 }

const coin = (x: number, y: number, wide = 13): Shape => ({
  points: ellipse(x, y, wide, wide * 0.42),
  colors: ["#e8a838"],
  light: 0.8,
  outer: 3.4,
  painted: { deep: "#8a4a28", high: "#fff0b0", round: 4 },
})

/** What a purse is when all of it was paid. */
const purse: Glass = [
  {
    points: [
      -46, 0, -50, -14, -34, -30, -16, -34, -6, -30, 8, -20, 22, -2, 14, 0,
    ],
    colors: ["#a8683c", "#925432"],
    light: 0.7,
    outer: 5,
    cut: strips(1.2, 22),
    painted: {
      ...LEATHER,
      strokes: [line([-20, -34, -12, -20, 4, -20], 3, { paint: "#3a1c2c" })],
    },
  },
  {
    points: limb([-12, -36, -2, -28, 10, -20], [7, 8, 7]),
    colors: ["#c8924a"],
    light: 0.75,
    outer: 3.6,
  },
  coin(40, -5),
]

/** Muffs for the ears, which somebody didn't think warm enough after all. */
const muffs: Glass = [
  {
    points: limb(
      [-34, -16, -26, -48, 0, -60, 26, -48, 34, -16],
      [8, 8, 8, 8, 8],
    ),
    colors: ["#8a78b8"],
    light: 0.75,
    outer: 4,
    painted: STEEL,
  },
  ...[-34, 34].map((x) => ({
    points: ellipse(x, -18, 19, 20),
    colors: ["#d8a0b8", "#c88aa8"],
    light: 0.75,
    outer: 5,
    cut: strips(0.4, 19),
    painted: { deep: "#6a3868", high: "#fff0f4", round: 9, hatch: 0.16 },
  })),
]

/** A slipper: whoever wore it left on tiptoe, and in a hurry. */
const slipper: Glass = [
  {
    points: [
      -46, 0, -48, -9, -16, -11, -8, -30, 12, -38, 32, -26, 52, -36, 50, -12,
      40, 0,
    ],
    colors: ["#5a88b8", "#4a74a8"],
    light: 0.72,
    outer: 5,
    cut: strips(0, 30),
    painted: {
      deep: "#24285c",
      high: "#dcf0ff",
      round: 11,
      hatch: 0.12,
      strokes: [line([-6, -28, 4, -18, 8, -4], 3.4, { paint: "#1c1c48" })],
    },
  },
  {
    points: ellipse(10, -38, 11),
    colors: ["#f0e6f0"],
    light: 0.85,
    outer: 4,
    painted: { deep: "#9080b8", high: "#ffffff", round: 6, hatch: 0.12 },
  },
]

/** A weight, dropped by one who wanted to be lighter, or heavier. */
const weight: Glass = [
  {
    points: limb([-11, -50, -11, -66, 11, -66, 11, -50], [7, 7, 7, 7]),
    colors: ["#7a84a8"],
    light: 0.75,
    outer: 4,
  },
  {
    points: [-34, 0, -26, -44, -14, -52, 14, -52, 26, -44, 34, 0],
    colors: ["#5c6890", "#6a76a0"],
    light: 0.72,
    outer: 5.5,
    cut: strips(0, 36),
    painted: {
      ...STEEL,
      strokes: [line([-16, -28, -6, -14, 4, -26, 14, -14], 3.4)],
    },
  },
  {
    points: [28, 0, 40, -10, 58, -6, 62, 0],
    colors: ["#5a5474"],
    light: 0.6,
    outer: 4,
  },
]

/** A glove, which was to be taken off only for the ring. It lies beside it. */
const glove: Glass = [
  {
    points: [
      -52, 0, -54, -16, -30, -20, -4, -26, 8, -18, 26, -20, 28, -13, 12, -10,
      30, -9, 30, -3, 10, -2, 0, 0,
    ],
    colors: ["#f0e4d4", "#d8c4d8"],
    light: 0.85,
    outer: 4.5,
    cut: strips(1.57, 36),
    painted: {
      ...PAPER,
      strokes: [line([-34, -17, -33, -8, -35, -2], 3)],
    },
  },
  {
    points: limb(ring(50, -14, 11, 12, 0.2, 6.2), [4.5]),
    colors: ["#ffcf4a"],
    light: 1,
    outer: 3.4,
    painted: { deep: "#8a4a28", high: "#fff6c0", round: 4 },
  },
]

/** A letter of farewell that got no further than its first lines, and the ink. */
const letter: Glass = [
  {
    points: [-52, 0, -34, -20, 22, -20, 8, 0],
    colors: ["#e6d8b8"],
    isSharp: true,
    light: 0.8,
    outer: 4,
    painted: {
      ...PAPER,
      strokes: [-15, -10].map((y) =>
        line([-28 - y, y, -10, y + 1.5, 6, y], 2, { paint: "#4a3c70" }),
      ),
    },
  },
  {
    points: [
      22, 0, 20, -20, 28, -26, 28, -36, 44, -36, 44, -26, 52, -20, 50, 0,
    ],
    colors: ["#4a5aa8", "#3c4a94"],
    light: 0.75,
    outer: 4.6,
    cut: strips(0, 26),
    painted: STEEL,
  },
  {
    points: limb([38, -36, 48, -66, 66, -92], [3, 13, 4]),
    colors: ["#e8e0f0"],
    light: 0.85,
    outer: 3.6,
    painted: {
      deep: "#8070b0",
      high: "#ffffff",
      round: 5,
      strokes: [line([38, -36, 48, -66, 64, -90], 2)],
    },
  },
]

/** One sock. Whoever wore the other one is still looking for it. */
const sock: Glass = [
  {
    points: [
      -20, -66, 8, -70, 10, -34, 16, -22, 42, -16, 46, -2, 12, 0, -14, -4, -20,
      -26,
    ],
    colors: ["#f4ead8", "#6ac0b0"],
    light: 0.85,
    outer: 5,
    cut: (_, y) => Math.floor(y / 12),
    inner: 2.4,
    painted: {
      deep: "#6a58a0",
      high: "#fffdf0",
      round: 8,
      strokes: [spot(ring(34, -9, 6, 4), "#1c0a24", { strength: 0.8 })],
    },
  },
]

/** Somebody was left a box. What was in it went to somebody else. */
const empties: Glass = [
  {
    points: box(-42, -38, 76, 38),
    colors: ["#8a5a72", "#7c4e6a"],
    isSharp: true,
    light: 0.72,
    outer: 5,
    cut: strips(Math.PI / 2, 19),
    inner: 2.4,
    painted: { ...LEATHER, strokes: [spot(ring(-4, -20, 5, 6), "#241030")] },
  },
  {
    points: [-46, -38, 34, -40, 44, -62, -32, -64],
    colors: ["#9a6a80"],
    isSharp: true,
    light: 0.78,
    outer: 5,
    painted: LEATHER,
  },
  {
    // A receipt for it, and half of a seal
    points: [30, -2, 42, -24, 70, -18, 60, 2],
    colors: ["#f4e4c0"],
    light: 0.9,
    outer: 4,
    painted: {
      ...PAPER,
      strokes: [line([44, -16, 58, -13], 2.4), line([41, -9, 54, -6], 2.4)],
    },
  },
  {
    points: ellipse(58, -3, 9, 6),
    colors: ["#b0409c"],
    light: 0.9,
    outer: 3.4,
  },
]

/** Warm milk, which was brought to him. By now it has a skin on it. */
const milk: Glass = [
  {
    points: [-20, -62, 20, -62, 15, 0, -15, 0],
    colors: ["#9fc4f0", "#fff4e0", "#e8d4c0"],
    isSharp: true,
    light: 0.9,
    outer: 5,
    inner: 2.4,
    cut: (_, y) => (y < -47 ? 0 : y < -41 ? 2 : 1),
    painted: {
      deep: "#6a58a0",
      high: "#fffdf0",
      round: 8,
      strokes: [
        spot(ring(3, -44, 7, 2.4), "#8a5a80", { strength: 0.7 }),
        spot(ring(-9, -43, 3, 1.6), "#8a5a80", { strength: 0.7 }),
      ],
    },
  },
]

/** A spoon for the soup. Somebody left before it. */
const spoon: Glass = [
  {
    points: [
      -30, -8, -34, -24, -20, -36, -4, -30, 8, -34, 40, -58, 47, -52, 12, -24,
      4, -8, -14, 0,
    ], // prettier-ignore
    colors: ["#b8c8f4"],
    light: 0.9,
    outer: 5,
    painted: {
      deep: "#3c3c90",
      high: "#ffffff",
      round: 8,
      strokes: [line([-25, -12, -25, -22, -16, -28], 4, { paint: "light" })],
    },
  },
]

export const signs: Partial<Record<RoomName, Glass>> = {
  bellChamber: purse,
  organLoft: muffs,
  dryingLoft: slipper,
  topDrawer: sock,
  weighHouse: weight,
  longRoofs: glove,
  longTable: spoon,
  recordHall: letter,
  lastWill: empties,
  wakingRoom: milk,
}

/** So high is each of the candles that others have lit. */
export const STUBS = [34, 22, 44, 16, 28] as const

export const stub = (height: number): Glass => [
  {
    points: ellipse(0, -3, 17, 6),
    colors: ["#c8b490"],
    light: 0.7,
    outer: 3.4,
  },
  {
    points: box(-8, -height, 16, height - 3),
    colors: ["#f0e0b8", "#e4cfa0"],
    light: 0.9,
    outer: 4,
    cut: strips(0, 22),
    painted: {
      deep: "#a87848",
      high: "#fffbe8",
      round: 5,
      strokes: [spot(ring(5, -height + 6, 3), "#fffbe8", { strength: 0.7 })],
    },
  },
]
/** The flame of one, from its wick up. */
export const flame: Glass = [
  {
    points: [0, 3, -7, -6, -5, -15, 1, -27, 6, -14, 7, -5],
    colors: ["#ffd060"],
    light: 1.35,
    outer: 2.4,
    painted: { deep: "#f09030", high: "#fffbe0", round: 5 },
  },
]
