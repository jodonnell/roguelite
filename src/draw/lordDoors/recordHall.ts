import type { Glass } from "../glass/paintPart"
import { between, line, ring, spot } from "../glass/brush"
import { bricks, strips } from "../glass/cuts"
import { ellipse, limb } from "../glass/shapes"
import { frameOf, type Gate, leafOf, onBothSides } from "./gate"

/*
 * Stenotaph's door is his record, open in its middle. All who went in are in it, line
 * after line. There is a free line, and his pen lies ready.
 */

const PAGE = ["#ecd9b0", "#f4e4c0"]
const STONE = ["#8fb0ac", "#a0c0b8", "#84a4a4"]
const INKY = "#3d4fc4"
const BRASS = "#e2a53c"
const MOSS = "#7fae4c"
const NIGHT = "#170d30"

/** A line in his hand, which nobody can read. Most of them are crossed out. */
const written = (from: number, to: number, y: number, i: number) => {
  const count = 9
  const words = Array.from({ length: count + 1 }, (_, at) => [
    from + ((to - from) * at) / count,
    y + (at % 2 ? -5 : 4) * (((i * 7 + at * 3) % 4) * 0.3 + 0.5),
  ])
  return [
    line(words.flat(), 3, { paint: INKY, width: [3.2], strength: 0.85 }),
    ...(i % 3 === 1
      ? []
      : [
          line([from - 3, y + 2, to + 3, y - 3], 3, {
            paint: NIGHT,
            width: [3],
            strength: 0.8,
          }),
        ]),
  ]
}

const pages = [-94, 12].flatMap((from, side) =>
  between([0, -168], [0, -52], side ? 5 : 6, ([, y], i) =>
    written(from, from + 82, y, i + side),
  ).flat(),
)

const flower = [
  {
    points: limb([-52, -428, -76, -440, -90, -464], [6, 5, 4]),
    colors: ["#8ab83c"],
    light: 0.9,
    outer: 3.6,
  },
  ...Array.from({ length: 5 }, (_, i) => {
    const turn = (i / 5) * Math.PI * 2 - 0.4
    return {
      points: ellipse(-92 + Math.cos(turn) * 12, -470 + Math.sin(turn) * 12, 9),
      colors: ["#fff4f0"],
      light: 1.2,
      outer: 3.6,
    }
  }),
  {
    points: ellipse(-92, -470, 7),
    colors: ["#ffd040"],
    light: 1.3,
    outer: 3.4,
  },
]

const STEEL = { deep: "#2c2a5c", high: "#e8f0ff", round: 10, hatch: 0.1 }
const PAPER = { deep: "#8a6a80", high: "#fffdf0", round: 8, hatch: 0.06 }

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

export const recordHall: Gate = {
  sign: letter,
  leaves: [
    leafOf({
      colors: PAGE,
      light: 0.86,
      cut: strips(0, 106),
      inner: 4,
      painted: {
        deep: "#8a5c78",
        high: "#fffbe8",
        round: 22,
        hatch: 0.12,
        strokes: [
          ...pages,
          line([12, -34, 94, -34], 2.6, { paint: NIGHT, width: [2.6] }),
          // What is thumbed so often is worn at its corner.
          line([-96, -20, -76, -8, -60, -4], 4, { paint: "#b08a70" }),
        ],
      },
    }),
    // He looks over the edge of it.
    {
      points: [
        -86, -196, -84, -268, -62, -318, 0, -342, 62, -318, 84, -268, 86, -196,
      ],
      colors: STONE,
      light: 1,
      outer: 6.5,
      painted: {
        deep: "#38406e",
        high: "#f2fff2",
        round: 34,
        hatch: 0.16,
        strokes: [
          line([-14, -214, 0, -210, 14, -214], 4),
          line([48, -318, 40, -300, 52, -288, 46, -272], 3.4),
        ],
      },
    },
    ...onBothSides({
      points: ellipse(35, -252, 29),
      colors: [BRASS],
      light: 1.15,
      outer: 4.5,
      painted: { deep: "#8a4a30", high: "#fff8dc", round: 5 },
    }),
    ...onBothSides({
      points: ellipse(35, -252, 21),
      colors: [NIGHT],
      light: 0.6,
      outer: 3,
    }),
    ...onBothSides({
      // His fingers, on the edge
      points: [
        40, -204, 48, -212, 58, -206, 68, -212, 80, -202, 78, -178, 42, -178,
      ],
      colors: STONE,
      light: 1.05,
      outer: 5,
      painted: {
        deep: "#38406e",
        high: "#f2fff2",
        round: 9,
        strokes: [line([54, -200, 54, -182], 3), line([67, -202, 67, -182], 3)],
      },
    }),
  ],
  eyes: [
    { x: -35, y: -252, size: 14 },
    { x: 35, y: -252, size: 14 },
  ],
  gaze: ["#ffc648", "#fff8c8"],
  frame: [
    {
      points: [
        -74, -420, -72, -470, -46, -498, 0, -508, 46, -498, 72, -470, 74, -420,
      ],
      colors: STONE,
      light: 0.9,
      outer: 6,
      cut: bricks(80, 44, 5),
      painted: { deep: "#38406e", high: "#f2fff2", round: 16, hatch: 0.14 },
    },
    frameOf(["#6c84a0", "#7890a8", "#607896"], {
      deep: "#2a2c60",
      high: "#d8f0e8",
    }),
    {
      // The ink, and in it the pen
      points: limb([0, -440, 26, -480, 62, -520, 92, -538], [4, 17, 20, 3]),
      colors: ["#fff1d6", "#fff8e8"],
      light: 1.25,
      outer: 5.5,
      painted: {
        deep: "#b08ab8",
        high: "#fffdf4",
        round: 10,
        strokes: [line([2, -444, 34, -486, 86, -534], 4)],
      },
    },
    {
      points: [-32, -416, -36, -442, -18, -456, 18, -456, 36, -442, 32, -416],
      colors: [INKY],
      light: 1.1,
      outer: 6,
      painted: {
        deep: "#170d50",
        high: "#a0b4ff",
        round: 13,
        strokes: [spot(ring(-14, -440, 5, 7), "#d8e4ff")],
      },
    },
    {
      points: [
        -150, -270, -152, -320, -130, -372, -96, -414, -58, -440, -52, -424,
        -80, -404, -92, -376, -112, -362, -116, -330, -132, -310, -134, -276,
      ],
      colors: [MOSS, "#8cba54", "#6e9c48"],
      light: 0.95,
      cut: strips(1, 26),
      painted: { deep: "#28503c", high: "#e0f090", round: 9, hatch: 0.14 },
    },
    ...flower,
  ],
  light: ["#ffd890", "#ffc868", "#ffe8b8"],
  shade: [
    -58, 0, -58, -120, -46, -156, 0, -174, 46, -156, 58, -120, 58, -96, 78,
    -140, 104, -178, 90, -126, 72, -78, 58, -60, 58, 0,
  ],
  peers: [
    [-17, -132],
    [17, -132],
  ],
  slab: ["#607896", "#6c84a0"],
}
