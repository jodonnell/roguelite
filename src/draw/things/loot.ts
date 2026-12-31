import type { Loot } from "@/src/sim/loot"
import { line, ring } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { oval } from "./shapes"

/** Around 0, 0, as it turns there. */
const coin: Glass = [
  {
    points: oval(0, 0, 14, 14, 16),
    colors: ["#ffbe30"],
    light: 1.3,
    outer: 3.4,
    painted: {
      deep: "#c0501e",
      high: "#fff8b8",
      round: 10,
      strokes: [
        line(ring(0, 0, 8.5), 2, { paint: "#8a3a20", width: [2] }),
        line([0, -4.5, 0, 4.5], 3.4, { paint: "#8a3a20" }),
      ],
    },
  },
]

/** A honey cake with icing that runs down it. Its foot is at 0, 0. */
const cake: Glass = [
  {
    points: [-19, -20, -21, -8, -18, 0, 18, 0, 21, -8, 19, -20],
    colors: ["#e8902c"],
    light: 1.1,
    outer: 4,
    painted: { deep: "#8a2c3c", high: "#ffe08a", round: 11 },
  },
  {
    points: [
      -23, -22, -16, -33, 0, -36, 16, -33, 23, -22, 19, -13, 13, -19, 7, -10, 0,
      -18, -8, -12, -14, -19, -20, -13,
    ],
    colors: ["#f4e2d0"],
    light: 1.3,
    outer: 3.6,
    painted: { deep: "#9a6ab8", high: "#fffdf0", round: 10 },
  },
  {
    // A plum, as it was always one.
    points: oval(0, -38, 6),
    colors: ["#a04ac0"],
    light: 1.3,
    outer: 3,
    painted: { deep: "#3c1470", high: "#ffc8ff", round: 6 },
  },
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
