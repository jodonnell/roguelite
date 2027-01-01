import { between, line, ring, spot } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { box, ellipse, limb, soften } from "../glass/shapes"
import { frameOf, type Gate, leafOf, onBothSides } from "./gate"

/*
 * The Notarantula's door is a will that hasn't been opened yet, with her seal on it.
 * Her pens come in over the frame, as she has been waiting for somebody to sign.
 */

const VELLUM = ["#f0dcb4", "#f8e8c8"]
const WAX = "#b0409c"
const WAX_LIT = "#d062b4"
const WAXEN = { deep: "#3c1068", high: "#ffc4ec" }
const BRASS = "#f0b23c"
const BRASSY = { deep: "#9a4a3c", high: "#fff6c0" }
const INKY = "#3d4fc4"
const NIGHT = "#1a0a2c"

/** Her spectacles, which are four: from the largest to the smallest. */
const PAIRS = [
  { y: -176, aside: 27, size: 17 },
  { y: -210, aside: 22, size: 12 },
  { y: -235, aside: 17, size: 9 },
  { y: -254, aside: 12, size: 6.4 },
]

const lines = [-366, -336, -306, -84, -60, -36].flatMap((y, i) => {
  const wide = i === 0 ? 44 : i === 1 ? 70 : 82
  return between([-wide, y], [wide, y], 2, (_, at) =>
    line(
      [
        at ? 6 : -wide, y, at ? wide * 0.4 : -wide * 0.6, y - 5,
        at ? wide * 0.7 : -wide * 0.3, y + 4, at ? wide : -6, y - 2,
      ], // prettier-ignore
      3.2,
      { paint: INKY, strength: 0.75, width: [3.2] },
    ),
  )
})

/** One of her legs: it comes round the frame, and its nib is on the paper. */
const pen = (points: readonly number[], nib: readonly number[]): Shape[] => [
  {
    points: limb(points, [11, 10, 8, 6]),
    colors: [WAX_LIT],
    light: 1.05,
    outer: 5.5,
    painted: { ...WAXEN, round: 8 },
  },
  {
    points: nib,
    colors: [BRASS],
    isSharp: true,
    light: 1.2,
    outer: 4.5,
    painted: { ...BRASSY, round: 5 },
  },
]

const LEATHER = { deep: "#4a2430", high: "#f0c890", round: 10, hatch: 0.12 }
const PAPER = { deep: "#8a6a80", high: "#fffdf0", round: 8, hatch: 0.06 }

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

export const lastWill: Gate = {
  sign: empties,
  leaves: [
    leafOf({
      colors: VELLUM,
      light: 0.86,
      cut: strips(0, 106),
      inner: 4,
      painted: {
        deep: "#8a5c78",
        high: "#fffbe8",
        round: 22,
        hatch: 0.12,
        strokes: lines,
      },
    }),
    // A ribbon around all of it
    {
      points: [-104, -208, 104, -208, 104, -180, -104, -180],
      colors: ["#7a3494"],
      isSharp: true,
      light: 0.95,
      outer: 5,
      painted: { ...WAXEN, round: 9 },
    },
    {
      points: soften([
        -74, -196, -62, -256, -20, -286, 26, -284, 66, -252, 76, -200, 62, -148,
        34, -124, 26, -104, 12, -122, -26, -122, -40, -110, -58, -146,
      ]), // prettier-ignore
      colors: [WAX],
      light: 1.1,
      outer: 6.5,
      painted: {
        ...WAXEN,
        round: 26,
        strokes: [
          line([-58, -214, -46, -248, -16, -270], 6, { paint: "light" }),
          line([-12, -142, 0, -146, 12, -142], 5),
        ],
      },
    },
    ...PAIRS.flatMap(({ y, aside, size }) =>
      onBothSides(
        {
          points: ellipse(aside, y, size * 1.36),
          colors: [BRASS],
          light: 1.15,
          outer: 3.6,
          painted: { ...BRASSY, round: 4 },
        },
        {
          points: ellipse(aside, y, size),
          colors: [NIGHT],
          light: 0.6,
          outer: 2,
        },
      ),
    ),
  ],
  eyes: PAIRS.flatMap(({ y, aside, size }) =>
    [-1, 1].map((side) => ({ x: side * aside, y, size: size * 0.78 })),
  ),
  gaze: ["#8fe070", "#f6ffd0"],
  frame: [
    frameOf(["#6a5488", "#765e94", "#5e4a7c"], {
      deep: "#241450",
      high: "#e8d0f0",
    }),
    ...onBothSides(
      ...pen(
        [150, -236, 138, -330, 112, -372, 84, -330],
        [91, -336, 78, -330, 66, -292, 88, -318],
      ),
      ...pen(
        [152, -90, 146, -168, 118, -190, 92, -146],
        [99, -150, 86, -146, 74, -108, 96, -132],
      ),
    ),
    // A scale on top, in which a feather weighs as much as a purse.
    {
      points: limb([-64, -470, 0, -486, 64, -470], [4, 7, 4]),
      colors: [BRASS],
      light: 1.15,
      outer: 5,
      painted: { ...BRASSY, round: 5 },
    },
    ...onBothSides({
      points: soften([44, -452, 84, -452, 76, -436, 52, -436]),
      colors: [BRASS],
      light: 1.1,
      outer: 4.6,
      painted: {
        ...BRASSY,
        round: 5,
        strokes: [line([48, -450, 64, -470, 80, -450], 2.4)],
      },
    }),
    {
      points: [-13, -424, -9, -476, 0, -520, 9, -476, 13, -424],
      colors: [WAX_LIT],
      light: 1.1,
      outer: 5.5,
      painted: {
        ...WAXEN,
        round: 7,
        strokes: [spot(ring(0, -480, 4.5), BRASS)],
      },
    },
  ],
  light: ["#ffd8f0", "#e8a0e0", "#ffe8c0"],
  shade: [
    -96, 0, -104, -70, -72, -128, -40, -96, -46, -170, -34, -232, 0, -262, 34,
    -232, 46, -170, 40, -96, 72, -128, 104, -70, 96, 0, 80, -72, 50, -50, -50,
    -50, -80, -72,
  ],
  peers: [
    [-15, -176],
    [15, -176],
    [-12, -198],
    [12, -198],
  ],
  slab: ["#6a5488", "#765e94"],
}
