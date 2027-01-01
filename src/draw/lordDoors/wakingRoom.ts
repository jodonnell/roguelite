import type { Glass } from "../glass/paintPart"
import { line, ring, spot } from "../glass/brush"
import { strips } from "../glass/cuts"
import { ellipse, limb } from "../glass/shapes"
import { frameOf, type Gate, leafOf, onBothSides } from "./gate"

/*
 * The door of the Insomniarch is padded from top to bottom, so that nothing gets in. One
 * thing does: in the middle of it is an ear of brass, and its eyes never close.
 */

const PADS = ["#4a4096", "#564aa6", "#42388a"]
const BRASS = "#f0b040"
const brass = { deep: "#8a3a5c", high: "#fff4b8", round: 9 }
const NIGHT = "#1a0a2c"

const button = (x: number, y: number) => ({
  points: ellipse(x, y, 7, 7, 14),
  colors: [BRASS],
  light: 1.1,
  outer: 3.4,
  painted: { ...brass, round: 4 },
})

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

export const wakingRoom: Gate = {
  sign: milk,
  leaves: [
    leafOf({
      colors: PADS,
      light: 0.8,
      // Quilted, in squares that stand on a corner
      cut: (x, y) =>
        Math.floor((x + y + 900) / 62) * 40 + Math.floor((x - y + 900) / 62),
      inner: 4.4,
      painted: { deep: "#1c0e58", high: "#b8a8ff", round: 20, hatch: 0.1 },
    }),
    ...[
      [-62, -62],
      [62, -62],
      [-62, -186],
      [62, -186],
      [-31, -31],
      [31, -31],
      [-31, -341],
      [31, -341],
    ].map(([x, y]) => button(x, y)),
    // A nightcap hangs over it, and it has whiskers of its own.
    {
      points: [
        -56, -270, -40, -318, 0, -338, 44, -316, 70, -270, 78, -226, 64, -222,
        52, -258, 30, -276, 0, -282, -30, -278,
      ], // prettier-ignore
      colors: ["#7c62cc", "#9a84e0"],
      light: 1,
      cut: strips(1.1, 30),
      outer: 6,
      inner: 3,
      painted: { deep: "#2c1470", high: "#efe2ff", round: 12 },
    },
    {
      points: ellipse(71, -214, 12, 12, 18),
      colors: ["#ffd878"],
      light: 1.2,
      outer: 4.5,
      painted: { ...brass, round: 6 },
    },
    // The ear, as wide as a plate
    {
      points: ellipse(0, -126, 62, 62, 34),
      colors: [BRASS],
      light: 1.15,
      outer: 6.5,
      painted: {
        ...brass,
        round: 14,
        strokes: [line(ring(0, -126, 54), 3, { strength: 0.6 })],
      },
    },
    {
      points: ellipse(0, -126, 44, 44, 30),
      colors: ["#4a2050"],
      light: 0.7,
      outer: 4.5,
      painted: {
        deep: NIGHT,
        high: "#c05a6a",
        round: 14,
        strokes: [
          line(ring(0, -124, 30), 3.4),
          line(ring(0, -122, 19), 3.4),
          spot(ring(0, -120, 9), "ink"),
        ],
      },
    },
  ],
  eyes: [
    { x: -30, y: -232, size: 15 },
    { x: 30, y: -232, size: 15 },
  ],
  gaze: ["#ffc23a", "#fff8c0"],
  frame: [
    frameOf(["#5c4a98", "#6856a6", "#503f88"], {
      deep: "#1a0e50",
      high: "#dccfff",
    }),
    // Sheep go over it, one by one.
    ...[-96, -34, 30, 92].flatMap((x, i) => {
      const y = [-430, -478, -484, -436][i]
      return [
        {
          points: ellipse(x, y, 25, 18, 20),
          colors: ["#eee6ff"],
          light: 1.1,
          outer: 5,
          painted: {
            deep: "#6a5ac0",
            high: "#fffdf2",
            round: 9,
            strokes: [line(ring(x - 4, y, 8, 6, 0.5, 4.6), 2.6)],
          },
        },
        {
          points: ellipse(x + 24, y - 4, 11, 9, 16),
          colors: ["#5a46a8"],
          light: 1,
          outer: 4,
          painted: { deep: "#1c0c4c", high: "#c4b4ff", round: 5 },
        },
        ...[-10, 10].map((aside) => ({
          points: limb([x + aside, y + 14, x + aside * 1.6, y + 27], [4, 3]),
          colors: ["#5a46a8"],
          light: 1,
          outer: 3,
        })),
      ]
    }),
    // His crown
    {
      points: [
        -34, -512, -40, -542, -18, -528, 0, -552, 18, -528, 40, -542, 34, -512,
      ], // prettier-ignore
      colors: [BRASS],
      isSharp: true,
      light: 1.2,
      outer: 5,
      painted: brass,
    },
    ...onBothSides({
      points: limb([118, -300, 142, -318, 150, -350], [7, 8, 15]),
      colors: [BRASS],
      light: 1.1,
      outer: 5,
      painted: brass,
    }),
  ],
  light: ["#cfdcff", "#fff0c0", "#98a8f8"],
  shade: [
    -60, 0, -44, -80, -36, -150, -28, -186, -66, -236, -78, -262, -40, -262,
    -16, -212, -20, -250, 8, -270, 20, -214, 44, -262, 80, -262, 68, -236, 30,
    -186, 36, -150, 44, -80, 60, 0,
  ], // prettier-ignore
  peers: [
    [-7, -222],
    [9, -222],
  ],
  slab: ["#5c4a98", "#6856a6"],
}
