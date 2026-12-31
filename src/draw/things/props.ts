import type { PropName } from "@/src/sim/props"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { box } from "./shapes"

const CREAM = ["#ffeecb", "#ffe2ae"]
const GOLD = ["#ffcf4a", "#ffbf38"]

/** A fat jar with a band around it, in one of several glazes. */
const jar = (glaze: readonly string[], band: readonly string[]): Glass => [
  {
    points: [
      -15, -56, -27, -42, -30, -26, -26, -10, -18, 0, 18, 0, 26, -10, 30, -26,
      27, -42, 15, -56,
    ],
    colors: glaze,
    light: 1,
    outer: 5,
    cut: (x, y) => (y < -36 ? 0 : 4) + (x < -8 ? 0 : x < 10 ? 1 : 2),
  },
  {
    points: [
      -29, -34, -14, -31, 0, -30, 14, -31, 29, -34, 30, -22, 14, -18, 0, -17,
      -14, -18, -30, -22,
    ],
    colors: band,
    light: 1.15,
    outer: 3,
    inner: 2.4,
    cut: (x) => Math.floor((x + 6) / 12),
  },
  {
    points: box(-20, -66, 40, 11),
    colors: CREAM,
    isSharp: true,
    light: 1.15,
    outer: 4,
  },
]

const chest: Glass = [
  {
    points: box(-43, -36, 86, 35),
    colors: ["#d9703a", "#c9602f", "#e07c40"],
    isSharp: true,
    light: 0.95,
    outer: 5,
    cut: (x) => Math.floor((x + 43) / 21.5),
  },
  {
    points: [
      -45, -36, -45, -36, -45, -52, -34, -66, 0, -70, 34, -66, 45, -52, 45, -36,
      45, -36,
    ],
    colors: ["#f08a48", "#e67a3c"],
    light: 1,
    outer: 5,
    cut: (x) => Math.floor((x + 45) / 22.5),
  },
  {
    points: box(-46, -40, 92, 9),
    colors: GOLD,
    isSharp: true,
    light: 1.15,
    outer: 4,
    inner: 2.4,
    cut: (x) => Math.floor((x + 46) / 23),
  },
  {
    points: [-11, -46, 11, -46, 11, -27, 0, -19, -11, -27],
    colors: GOLD,
    isSharp: true,
    light: 1.3,
    outer: 4,
  },
  {
    points: box(-2, -39, 4, 10),
    colors: ["#3a1a24"],
    isSharp: true,
    light: 0.4,
    outer: 1,
  },
]

const SILVER = ["#dfe8ff", "#c4d2f4", "#f4f8ff", "#aebfe8"]
/** A great silver cover on a dish, and what is under it doesn't fit. */
const trove: Glass = [
  ...[-34, -14, 9, 31].map((x, i) => ({
    points: box(x - 11, -24 - (i % 2) * 4, 22, 13),
    colors: GOLD,
    isSharp: true,
    light: 1.25,
    outer: 3.4,
  })),
  {
    points: [-60, -14, 60, -14, 52, -3, 22, 0, -22, 0, -52, -3],
    colors: SILVER,
    light: 1.1,
    outer: 5,
    cut: (x) => Math.floor((x + 60) / 30),
  },
  {
    points: [
      -47, -26, -44, -48, -32, -66, -12, -76, 12, -76, 32, -66, 44, -48, 47,
      -26, 20, -31, -20, -31,
    ],
    colors: SILVER,
    light: 1.2,
    outer: 5,
    cut: (x, y) => Math.floor((x + y * 0.3 + 90) / 25) + (y < -52 ? 0 : 7),
  },
  {
    points: [-8, -76, -13, -86, 0, -96, 13, -86, 8, -76],
    colors: ["#ff9ad0", "#ffc0e2"],
    isSharp: true,
    light: 1.4,
    outer: 4,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  // Gems that look out
  ...(
    [
      [-25, -19, "#5ae0c8"],
      [21, -21, "#b48aff"],
    ] as const
  ).map(([x, y, color]) => ({
    points: [x - 8, y, x, y - 9, x + 8, y, x, y + 9],
    colors: [color],
    isSharp: true,
    light: 1.4,
    outer: 3.4,
  })),
]

/** What waits at the end of the waves: a strongbox that can't hold all of it. */
const hoard: Glass = [
  // Coins that lie about before it is even open.
  ...[-62, 58, -48, 66].map((x, i): Glass[number] => ({
    points: ellipse(x, -7 - (i > 1 ? 5 : 0), 13, 8, 18),
    colors: i % 2 ? GOLD : ["#ffe07a", "#ffcf4a"],
    light: 1.25,
    outer: 4,
  })),
  {
    points: [-50, -46, 50, -46, 57, -1, -57, -1],
    colors: ["#7a4fd0", "#8d62e4", "#6a42bc"],
    isSharp: true,
    light: 1,
    outer: 5,
    cut: (x) => Math.floor((x + 57) / 19),
  },
  // Gold swells out under the lid.
  {
    points: [
      -50, -44, -44, -56, -30, -53, -18, -62, -2, -56, 14, -63, 28, -54, 42,
      -58, 50, -44,
    ],
    colors: ["#ffe07a", "#ffcf4a", "#ffb93a"],
    light: 1.55,
    outer: 4,
    inner: 2.4,
    cut: (x, y) => Math.floor((x + 50) / 13) + (y < -52 ? 1 : 0),
  },
  {
    points: [-55, -60, -44, -86, -20, -98, 20, -98, 44, -86, 55, -60, 0, -76],
    colors: ["#9a70f0", "#8d62e4", "#a981ff"],
    light: 1.05,
    outer: 5,
    cut: (x) => Math.floor((x + 55) / 22),
  },
  ...[-34, 34].map((x): Glass[number] => ({
    points: box(x - 6, -46, 12, 45),
    colors: GOLD,
    isSharp: true,
    light: 1.15,
    outer: 4,
    cut: (_, y) => Math.floor(y / 16),
  })),
  {
    points: ellipse(0, -30, 15, 17, 6),
    colors: ["#7af0dc", "#aef8ea", "#5ad8d0"],
    isSharp: true,
    light: 1.6,
    outer: 5,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -30 ? 1 : 0),
  },
]

/** What each prop may look like. Which of them it is goes by its number. */
export const propGlass: Readonly<Record<PropName, readonly Glass[]>> = {
  jar: [
    jar(["#ff8f4d", "#f57c42"], ["#ffd76a", "#ffe9a8"]),
    jar(["#ff7d6b", "#ee6a60"], ["#ffe3b8", "#ffc98a"]),
    jar(["#ffb24a", "#f5a03c"], ["#ff8a5c", "#ffd9a0"]),
  ],
  chest: [chest],
  trove: [trove],
  hoard: [hoard],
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
}
