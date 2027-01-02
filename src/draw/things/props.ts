import type { PropName } from "@/src/sim/props"
import { line, ring, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { box } from "./shapes"

const GOLD = "#d89c34"
const GILT = { deep: "#7a3040", high: "#ffe894" }

/** A fat jar with a cloth over it, in one of several glazes. */
const jar = (glaze: string, deep: string, band: `#${string}`): Glass => [
  {
    points: [
      -15, -56, -27, -42, -30, -26, -26, -10, -18, 0, 18, 0, 26, -10, 30, -26,
      27, -42, 15, -56,
    ],
    colors: [glaze],
    light: 0.88,
    outer: 5,
    painted: {
      deep,
      high: "#e8b078",
      round: 26,
      hatch: 0.12,
      strokes: [
        // Its glaze has run down, and one drop never got to the floor.
        spot(
          [
            -34, -40, 0, -36, 34, -40, 34, -26, 24, -23, 19, -12, 14, -22, 4,
            -25, -4, -19, -10, -24, -34, -27,
          ],
          band,
          { strength: 0.85 },
        ),
        line([21, -40, 24, -28, 22, -18], 3, { paint: "light" }),
      ],
    },
  },
  {
    points: [
      -17, -66, 0, -70, 17, -66, 21, -54, 12, -51, 4, -54, -6, -50, -14, -54,
      -21, -52,
    ],
    colors: ["#b8a284"],
    light: 0.92,
    outer: 4,
    painted: {
      deep: "#75528a",
      high: "#f0dcb0",
      round: 9,
      strokes: [line([-19, -59, 0, -61, 19, -59], 3, { paint: "#a05a30" })],
    },
  },
]

const chest: Glass = [
  {
    points: box(-43, -38, 86, 37),
    colors: ["#8e4a2a"],
    isSharp: true,
    light: 0.95,
    outer: 5,
    painted: {
      deep: "#3c1444",
      high: "#d88c50",
      round: 14,
      grain: 0,
      strokes: [line([-40, -13, 0, -12, 40, -13], 2.6, { strength: 0.7 })],
    },
  },
  {
    points: [
      -45, -36, -45, -36, -45, -52, -34, -66, 0, -70, 34, -66, 45, -52, 45, -36,
      45, -36,
    ],
    colors: ["#a05a30"],
    light: 1,
    outer: 5,
    painted: {
      deep: "#4a184a",
      high: "#eca060",
      round: 18,
      grain: 0,
      strokes: [line([-42, -54, 0, -56, 42, -54], 2.6, { strength: 0.7 })],
    },
  },
  {
    points: box(-46, -40, 92, 8),
    colors: [GOLD],
    isSharp: true,
    light: 1.05,
    outer: 4,
    painted: { ...GILT, round: 6 },
  },
  {
    points: [-12, -47, 12, -47, 12, -27, 0, -18, -12, -27],
    colors: [GOLD],
    isSharp: true,
    light: 1.25,
    outer: 4,
    painted: {
      ...GILT,
      round: 9,
      strokes: [
        spot([-3, -41, 3, -41, 2, -36, 4, -28, -4, -28, -2, -36], "ink"),
      ],
    },
  },
]

const SILVER = "#c2cdec"
const SHINE = { deep: "#4a4a94", high: "#ffffff" }
/** A great silver cover on a dish, and what is under it doesn't fit. */
const trove: Glass = [
  ...[-34, -14, 9, 31].map((x, i): Glass[number] => ({
    points: ellipse(x, -18 - (i % 2) * 4, 13, 9, 18),
    colors: ["#f0b83c"],
    light: 1.25,
    outer: 4,
    painted: { ...GILT, round: 6 },
  })),
  {
    points: [-60, -14, 60, -14, 52, -3, 22, 0, -22, 0, -52, -3],
    colors: [SILVER],
    light: 1.05,
    outer: 5,
    painted: { ...SHINE, round: 8 },
  },
  {
    points: [
      -47, -26, -44, -48, -32, -66, -12, -76, 12, -76, 32, -66, 44, -48, 47,
      -26, 20, -31, -20, -31,
    ],
    colors: [SILVER],
    light: 1.15,
    outer: 5,
    painted: {
      ...SHINE,
      round: 24,
      strokes: [
        line([-43, -40, 0, -45, 43, -40], 2.6, { strength: 0.7 }),
        line([-31, -52, -24, -62, -12, -69], 4, { paint: "light" }),
      ],
    },
  },
  {
    points: ellipse(0, -86, 12, 10, 18),
    colors: ["#e48ad0"],
    light: 1.35,
    outer: 4,
    painted: { deep: "#70288c", high: "#ffe4f8", round: 8 },
  },
  // Gems that look out
  ...(
    [
      [-25, -19, "#5ae0c8"],
      [21, -21, "#b48aff"],
    ] as const
  ).map(([x, y, color]): Glass[number] => ({
    points: [x - 8, y, x, y - 9, x + 8, y, x, y + 9],
    colors: [color],
    isSharp: true,
    light: 1.4,
    outer: 3.4,
    painted: { deep: "#2c3c98", high: "#ffffff", round: 6 },
  })),
]

/** What waits at the end of the waves: a strongbox that can't hold all of it. */
const hoard: Glass = [
  // Coins that lie about before it is even open.
  ...[-62, 58, -48, 66].map((x, i): Glass[number] => ({
    points: ellipse(x, -7 - (i > 1 ? 5 : 0), 13, 8, 18),
    colors: ["#f0b83c"],
    light: 1.2,
    outer: 4,
    painted: { ...GILT, round: 6 },
  })),
  {
    points: [-50, -46, 50, -46, 57, -1, -57, -1],
    colors: ["#6240b0"],
    isSharp: true,
    light: 1,
    outer: 5,
    painted: { deep: "#201058", high: "#c8a0ff", round: 18 },
  },
  // Gold swells out under the lid.
  {
    points: [
      -50, -44, -44, -56, -30, -53, -18, -62, -2, -56, 14, -63, 28, -54, 42,
      -58, 50, -44,
    ],
    colors: ["#ffc040"],
    light: 1.45,
    outer: 4,
    painted: {
      deep: "#c0501e",
      high: "#fff6b0",
      round: 9,
      strokes: [
        [-32, -47],
        [-13, -51],
        [9, -50],
        [30, -48],
      ].map(([x, y]) => line(ring(x, y, 8, 5, 3.1, 6.2), 2.4)),
    },
  },
  {
    points: [-55, -60, -44, -86, -20, -98, 20, -98, 44, -86, 55, -60, 0, -76],
    colors: ["#7450c8"],
    light: 1.05,
    outer: 5,
    painted: { deep: "#28146a", high: "#e0c0ff", round: 20 },
  },
  ...[-34, 34].map((x): Glass[number] => ({
    points: box(x - 6, -46, 12, 45),
    colors: [GOLD],
    isSharp: true,
    light: 1.1,
    outer: 4,
    painted: { ...GILT, round: 7 },
  })),
  {
    points: ellipse(0, -30, 15, 17, 6),
    colors: ["#48d0c4"],
    isSharp: true,
    light: 1.45,
    outer: 5,
    painted: {
      deep: "#1c62a8",
      high: "#eafff0",
      round: 10,
      strokes: [
        line([0, -46, -2, -30, 0, -14], 2.4),
        line([-2, -30, 14, -37], 2.4),
      ],
    },
  },
]

const PAPER = { deep: "#8a5a6a", high: "#fffae0" }
/** A label of some far place, which it has been to. */
const label = (points: readonly number[], color: string): Glass[number] => ({
  points: [...points],
  colors: [color],
  light: 1.2,
  outer: 2.6,
  painted: { ...PAPER, round: 5 },
})
/**
 * The trunk of a visitor, with a hat box on it: as pale as nothing else is that stands about in
 * the castle, with a label in another color from every place that it has been to.
 */
const trunk: Glass = [
  {
    points: box(-62, -74, 124, 73),
    colors: ["#fbeecb"],
    isSharp: true,
    light: 1.45,
    outer: 5.5,
    painted: {
      deep: "#c08a8a",
      high: "#ffffff",
      round: 14,
      grain: 0,
      strokes: [line([-59, -40, 0, -39, 59, -40], 3, { strength: 0.8 })],
    },
  },
  ...[-42, 42].map((x): Glass[number] => ({
    points: box(x - 7, -77, 14, 76),
    colors: ["#1fa8a0"],
    isSharp: true,
    light: 1.3,
    outer: 4,
    painted: { deep: "#0c4a78", high: "#a0ffe8", round: 6 },
  })),
  label([-29, -69, 5, -74, 9, -48, -24, -44], "#f0559a"),
  label(ellipse(19, -21, 15, 14, 14), "#3f7fe0"),
  label([-30, -30, -4, -34, -15, -8], "#ffc43a"),
  // The handle on which it was carried up, or down, all those stairs.
  {
    points: [
      -14, -77, -9, -88, 9, -88, 14, -77, 8, -77, 4, -82, -4, -82, -8, -77,
    ],
    colors: [GOLD],
    light: 1.2,
    outer: 3.4,
    painted: { ...GILT, round: 4 },
  },
  {
    points: [-44, -84, 38, -84, 34, -116, -40, -116],
    colors: ["#f0559a"],
    light: 1.4,
    outer: 5,
    painted: {
      deep: "#7a1c78",
      high: "#ffc0dc",
      round: 18,
      strokes: [-26, -3, 20].map((x) =>
        line([x, -114, x - 1, -86], 6, { paint: "#fff4dc" }),
      ),
    },
  },
  {
    points: [-48, -114, 42, -114, 37, -127, -3, -132, -43, -127],
    colors: ["#fbeecb"],
    light: 1.45,
    outer: 5,
    painted: { deep: "#c08a8a", high: "#ffffff", round: 9 },
  },
]

/** What each prop may look like. Which of them it is goes by its number. */
export const propGlass: Readonly<Record<PropName, readonly Glass[]>> = {
  jar: [
    jar("#9c5230", "#3c1240", "#c08a44"),
    jar("#8e4e58", "#361448", "#b89080"),
    jar("#94682c", "#44183c", "#633c38"),
  ],
  chest: [chest],
  trove: [trove],
  hoard: [hoard],
  trunk: [trunk],
}

type Pane = readonly [x: number, y: number, width: number, height: number]

/** Where the panes of each prop are, to break it along its lead. */
export const propPanes: Readonly<Record<PropName, readonly Pane[]>> = {
  jar: [
    [-22, -69, 44, 15],
    [-31, -57, 23, 25],
    [-9, -57, 20, 25],
    [10, -57, 21, 25],
    [-32, -34, 18, 17],
    [-15, -34, 30, 17],
    [14, -34, 18, 17],
    [-31, -20, 23, 21],
    [-9, -20, 20, 21],
    [10, -20, 21, 21],
  ],
  chest: [
    [-47, -71, 26, 33],
    [-23, -72, 24, 33],
    [0, -72, 24, 33],
    [22, -71, 26, 33],
    [-48, -42, 38, 13],
    [10, -42, 38, 13],
    [-13, -48, 26, 31],
    [-45, -32, 25, 33],
    [-22, -20, 22, 21],
    [0, -20, 22, 21],
    [21, -32, 25, 33],
  ],
  trove: [
    [-15, -98, 30, 23],
    [-48, -78, 32, 30],
    [-17, -78, 34, 24],
    [16, -78, 32, 30],
    [-49, -50, 25, 26],
    [-25, -55, 25, 26],
    [0, -55, 25, 26],
    [24, -50, 25, 26],
    [-46, -30, 24, 19],
    [-23, -30, 23, 19],
    [0, -30, 22, 19],
    [22, -30, 24, 19],
    [-62, -16, 40, 18],
    [-23, -16, 46, 18],
    [22, -16, 40, 18],
  ],
  hoard: [
    [-55, -98, 38, 38],
    [-18, -98, 36, 26],
    [17, -98, 38, 38],
    [-50, -63, 34, 19],
    [-16, -63, 32, 19],
    [16, -63, 34, 19],
    [-57, -46, 40, 46],
    [-16, -48, 32, 36],
    [17, -46, 40, 46],
  ],
  trunk: [
    [-49, -133, 46, 22],
    [-4, -133, 47, 22],
    [-46, -113, 42, 32],
    [-5, -113, 44, 32],
    [-63, -78, 30, 41],
    [-34, -78, 36, 35],
    [1, -78, 32, 39],
    [32, -78, 31, 41],
    [-63, -38, 38, 38],
    [-26, -44, 46, 44],
    [19, -38, 44, 38],
  ],
}
