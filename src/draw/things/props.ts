import type { PropName } from "@/src/sim/props"
import type { Glass } from "../glass/paintPart"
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

/** What each prop may look like. Which of them it is goes by its number. */
export const propGlass: Readonly<Record<PropName, readonly Glass[]>> = {
  jar: [
    jar(["#ff8f4d", "#f57c42"], ["#ffd76a", "#ffe9a8"]),
    jar(["#ff7d6b", "#ee6a60"], ["#ffe3b8", "#ffc98a"]),
    jar(["#ffb24a", "#f5a03c"], ["#ff8a5c", "#ffd9a0"]),
  ],
  chest: [chest],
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
}
