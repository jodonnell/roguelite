import { line, ring, spot } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { box, ellipse } from "../glass/shapes"
import { FUR, tufts } from "../tallboyar/head"
import { frameOf, type Gate, leafOf, onBothSides } from "./gate"

/*
 * The Tallboyar's door is a wardrobe of nothing but drawers, each of which has a face. The
 * more of them one counts, the better one knows what waits behind it.
 */

const WOOD = ["#b8683c", "#4984b4", "#8864b0", "#a8743c", "#46a08c"]
const GOLD = "#ffc83e"
const BRASS = { deep: "#8a4a24", high: "#fff2b0" }

/** A drawer in the door, with its two knobs, and its mouth between them. */
const drawer = (y: number, wide: number, i: number): Glass => [
  {
    points: box(-wide / 2, y - 27, wide, 54),
    colors: [WOOD[i % WOOD.length]],
    isSharp: true,
    light: 0.9,
    outer: 6,
    cut: strips(0, 38),
    painted: {
      deep: "#3a1c50",
      high: "#ffe8c0",
      round: 12,
      strokes: [
        line([-wide / 2 + 9, y - 18, 0, y - 20, wide / 2 - 9, y - 18], 2.6),
        line([-wide / 2 + 9, y + 18, 0, y + 20, wide / 2 - 9, y + 18], 2.6),
      ],
    },
  },
  {
    points: ellipse(0, y + 5, 8, 11),
    colors: ["#e8a83c"],
    light: 1,
    outer: 3.4,
    painted: {
      ...BRASS,
      round: 4,
      strokes: [
        spot(ring(0, y + 1, 3), "#1c0a24"),
        spot(box(-1.6, y + 2, 3.2, 9), "#1c0a24"),
      ],
    },
  },
  ...(i === 3
    ? []
    : onBothSides({
        points: ellipse(wide * 0.24, y - 3, 11),
        colors: [GOLD],
        light: 1.15,
        outer: 4,
        painted: {
          ...BRASS,
          round: 5,
          strokes: [
            line([wide * 0.24 - 7, y - 3, wide * 0.24 + 7, y - 3], 3.4),
          ],
        },
      })),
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

export const topDrawer: Gate = {
  sign: sock,
  leaves: [
    leafOf({
      colors: ["#54345f", "#4a2c58"],
      light: 0.7,
      cut: strips(0, 42),
      painted: { deep: "#1c0c34", high: "#b890c0", round: 20, hatch: 0.1 },
    }),
    ...[-36, -98, -160, -222, -284].flatMap((y, i) =>
      drawer(y, [186, 186, 176, 176, 150][i], i),
    ),
    // A stocking that was shut in, and hangs out
    {
      points: [
        52, -72, 70, -72, 69, -44, 74, -34, 88, -30, 86, -19, 62, -20, 53, -36,
      ],
      colors: ["#f4ead8", "#6ac0b0"],
      light: 1,
      outer: 4,
      cut: (_, y) => Math.floor(y / 11),
      inner: 2.2,
    },
  ],
  eyes: [
    { x: -42, y: -225, size: 14 },
    { x: 42, y: -225, size: 14 },
  ],
  gaze: ["#ffc030", "#fff8b0"],
  frame: [
    frameOf(["#a8744c", "#9a6844", "#b88058"], {
      deep: "#3c1c40",
      high: "#ffdca8",
    }),
    // His hat, which was too tall for the door
    ...tufts([-84, -424, -96, -470, -100, -516], 5, 24, -1.1),
    ...tufts([100, -516, 96, -470, 84, -424], 5, 24, -1.1),
    ...tufts([-96, -510, 0, -520, 96, -510], 9, 22, -1.2),
    {
      points: [
        -88, -420, -96, -470, -98, -512, 0, -520, 98, -512, 96, -470, 88, -420,
        0, -412,
      ],
      colors: FUR,
      light: 0.8,
      outer: 6.5,
      cut: strips(0.3, 44),
      painted: {
        deep: "#200e34",
        high: "#b08ace",
        round: 20,
        hatch: 0.34,
        grain: 1.5,
      },
    },
    {
      points: ellipse(0, -466, 24, 27),
      colors: [GOLD],
      light: 1.1,
      outer: 5,
      painted: {
        ...BRASS,
        round: 7,
        strokes: [
          spot(ring(0, -471, 8), "#1c3c90"),
          spot(box(-3, -468, 6, 18), "#1c3c90"),
        ],
      },
    },
  ],
  light: ["#ffd890", "#ffb870", "#c8a0ff"],
  shade: [
    -92, 0, -96, -60, -88, -120, -92, -180, -74, -230, -60, -262, -66, -330, 66,
    -330, 60, -262, 74, -230, 92, -180, 88, -120, 96, -60, 92, 0,
  ],
  peers: [
    [-22, -244],
    [22, -244],
  ],
  slab: ["#9a6844", "#a8744c"],
}
