import type { Glass } from "../glass/paintPart"
import { line, ring, spot, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import { box, ellipse, limb } from "../glass/shapes"
import { frameOf, type Gate, leafOf, onBothSides } from "./gate"

/*
 * The Bridegone's door is that of a church, with a wreath on it, and somebody has gone
 * out through it in a hurry: the print of a shoe is on it. Kettles hang over it.
 */

const IVORY = ["#e8d8bc", "#f2e6cc"]
const GREEN = "#2f9a8a"
const COPPER = "#f0a040"
const FLOWER = "#ffb02e"
const NIGHT = "#1a0a2c"
const leafy = { deep: "#1c3a7a", high: "#a8f4d8", round: 7 }
const copper = { deep: "#8a2f5c", high: "#fff2b0", round: 9 }

const kettle = (x: number, y: number, size: number) => [
  {
    points: limb([0, -490, x, y - 40 * size], [2.4]),
    colors: [FLOWER],
    light: 1,
    outer: 2.6,
  },
  {
    points: [
      x + 18 * size, y - 22 * size, x + 38 * size, y - 38 * size, x + 40 * size,
      y - 28 * size, x + 24 * size, y - 6 * size,
    ], // prettier-ignore
    colors: [COPPER],
    light: 1,
    outer: 4,
    painted: copper,
  },
  {
    points: ellipse(x, y - 19 * size, 27 * size, 20 * size),
    colors: [COPPER],
    light: 1.15,
    outer: 5,
    painted: copper,
  },
]

const PAPER = { deep: "#8a6a80", high: "#fffdf0", round: 8, hatch: 0.06 }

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

export const longRoofs: Gate = {
  sign: glove,
  leaves: [
    leafOf({
      colors: IVORY,
      light: 0.8,
      cut: strips(Math.PI / 2, 53),
      inner: 4,
      painted: {
        deep: "#7a54a8",
        high: "#fffbe4",
        round: 26,
        hatch: 0.14,
        strokes: [wash([-90, -60, 0, -50, 90, -60], 22, 0.4)],
      },
    }),
    {
      // The brim of his hat, and the dark under it.
      points: [-78, -300, 78, -300, 92, -284, 0, -274, -92, -284],
      colors: ["#5a78c8"],
      light: 1,
      outer: 6,
      painted: { deep: "#24126a", high: "#dcecff", round: 8 },
    },
    {
      points: box(-48, -372, 96, 74),
      colors: ["#5a78c8", "#7c9ae6"],
      light: 0.95,
      outer: 6,
      cut: strips(0, 40),
      painted: { deep: "#24126a", high: "#dcecff", round: 16 },
    },
    {
      points: [-70, -276, 0, -268, 70, -276, 58, -226, 0, -214, -58, -226],
      colors: [NIGHT],
      light: 0.5,
      outer: 5,
    },
    // Whiskers that hang
    ...onBothSides({
      points: limb([2, -206, 30, -200, 52, -176, 62, -150], [9, 10, 7, 3]),
      colors: ["#8a5ac8"],
      light: 1.1,
      outer: 4.5,
      painted: { deep: "#3a1a80", high: "#e8d0ff", round: 6 },
    }),
    // A wreath, and a shoe went right through the middle of it.
    ...Array.from({ length: 12 }, (_, i) => {
      const turn = (i / 12) * Math.PI * 2
      const isFlower = i % 3 === 0
      return {
        points: ellipse(
          Math.cos(turn) * 52,
          -82 + Math.sin(turn) * 52,
          isFlower ? 13 : 16,
          isFlower ? 13 : 12,
        ),
        colors: [isFlower ? FLOWER : GREEN],
        light: isFlower ? 1.2 : 0.95,
        outer: 4,
        painted: isFlower ? { ...copper, round: 6 } : leafy,
      }
    }),
    {
      points: limb([0, -62, 2, -84, 0, -108], [11, 9, 13]),
      colors: [NIGHT],
      light: 0.5,
      outer: 3.5,
      painted: { strokes: [spot(ring(0, -66, 9), "ink")] },
    },
  ],
  eyes: [
    { x: -30, y: -246, size: 14 },
    { x: 30, y: -246, size: 14 },
  ],
  gaze: ["#ffc23a", "#fff8c0"],
  frame: [
    frameOf(["#3c6a78", "#467684", "#345e6c"], {
      deep: "#1c2050",
      high: "#b0f0e4",
    }),
    ...kettle(-74, -428, 0.85),
    ...kettle(70, -434, 0.75),
    ...kettle(0, -396, 1.1),
    // The bow that they were tied with
    ...onBothSides({
      points: [4, -492, 46, -520, 54, -482, 44, -466],
      colors: [FLOWER],
      light: 1.15,
      outer: 5,
      painted: {
        ...copper,
        strokes: [line([8, -490, 26, -492, 46, -494], 3)],
      },
    }),
    {
      points: ellipse(0, -490, 14),
      colors: [FLOWER],
      light: 1.2,
      outer: 5,
      painted: copper,
    },
  ],
  light: ["#a8c8ff", "#ffe8b8", "#80a0f8"],
  shade: [
    -40, 0, -26, -74, -34, -140, -30, -156, -12, -162, -14, -184, -34, -190,
    -16, -194, -20, -250, 16, -254, 16, -196, 36, -190, 16, -184, 12, -162, 30,
    -156, 52, -110, 40, -104, 24, -132, 22, -74, 52, -40, 62, 0, 44, 0, 32, -32,
    6, -62, -14, 0,
  ], // prettier-ignore
  peers: [
    [-7, -176],
    [8, -176],
  ],
  slab: ["#3c6a78", "#467684"],
}
