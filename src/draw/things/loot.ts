import type { Loot } from "@/src/sim/loot"
import type { Glass } from "../glass/paintPart"
import { oval, slices } from "./shapes"

/** Around 0, 0, as it turns there. */
const coin: Glass = [
  {
    points: oval(0, 0, 14),
    colors: ["#ffcb3d", "#ffd95e", "#ffbe2e"],
    light: 1.25,
    outer: 3.2,
    inner: 1.8,
    cut: slices(5),
  },
  {
    points: oval(0, 0, 6),
    colors: ["#fff0b0"],
    light: 1.6,
    outer: 1.8,
  },
]

/** A honey cake with icing that runs down it. Its foot is at 0, 0. */
const cake: Glass = [
  {
    points: [-19, -20, -21, -8, -18, 0, 18, 0, 21, -8, 19, -20],
    colors: ["#ffa531", "#ff9724", "#ffb648"],
    light: 1.1,
    outer: 4,
    inner: 2,
    cut: (x) => Math.floor((x + 21) / 14),
  },
  {
    points: [
      -23, -22, -16, -33, 0, -36, 16, -33, 23, -22, 19, -13, 13, -19, 7, -10, 0,
      -18, -8, -12, -14, -19, -20, -13,
    ],
    colors: ["#fff3dc", "#ffe9cf"],
    light: 1.3,
    outer: 3.5,
    inner: 2,
    cut: (x) => (x < 1 ? 0 : 1),
  },
  { points: oval(0, -38, 5.5), colors: ["#ff5a72"], light: 1.4, outer: 3 },
]

/** What a cake runs with, on tiptoe. Each hangs from its hip at 0, 0. */
export const cakeLeg: Glass = [
  {
    points: [-3, -2, 3, -2, 4, 11, 11, 13, 11, 18, -4, 18],
    colors: ["#c96a1c"],
    light: 1.1,
    outer: 3.4,
  },
]
/** What it thinks of all this. */
export const cakeFace: Glass = [
  ...[2, 13].flatMap((x) => [
    { points: oval(x, -14, 5.5), colors: ["#ffffff"], light: 1.5, outer: 2.2 },
    { points: oval(x + 1, -13, 2), colors: ["#1a1030"], light: 0.3, outer: 0 },
  ]),
  { points: oval(8, -5, 3), colors: ["#5a1f10"], light: 0.5, outer: 1.6 },
]

export const lootGlass: Readonly<Record<Loot["look"], Glass>> = { coin, cake }
