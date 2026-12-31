import { fan } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { GILT, MILK } from "./paint"
import { OPAL } from "./opal"

/** The shapes that a key's head has, and that its keyhole has as well, around 0. */
const HEADS: readonly (readonly number[])[] = [
  // The sun
  Array.from({ length: 16 }, (_, i) => {
    const turn = (i * Math.PI) / 8
    const far = i % 2 ? 15 : 25
    return [Math.cos(turn) * far, Math.sin(turn) * far]
  }).flat(),
  // The moon
  [
    8, -25, -8, -22, -21, -9, -21, 9, -8, 22, 8, 25, 18, 18, 4, 14, -4, 0, 4,
    -14, 18, -18,
  ],
  // A heart
  [0, 24, -24, 0, -23, -15, -12, -22, 0, -11, 12, -22, 23, -15, 24, 0],
  // A house
  [-19, 22, -19, -4, -26, -4, 0, -27, 26, -4, 19, -4, 19, 22],
]
const headOf = (shape: number) => HEADS[shape % HEADS.length]

/** The key itself: it hangs by its head, which is at 0. */
export const keyGlasses: readonly Glass[] = HEADS.map((head): Glass => [
  {
    points: [
      -5, 16, 5, 16, 5, 68, 21, 68, 21, 60, 13, 60, 13, 54, 21, 54, 21, 46, 5,
      46, 5, 74, -5, 74,
    ],
    colors: ["#ffd564", "#ffc23e", "#ffe08a"],
    isSharp: true,
    light: 1.25,
    outer: 4.5,
    painted: { ...GILT, round: 5 },
  },
  {
    points: head,
    colors: OPAL,
    isSharp: true,
    light: 1.35,
    outer: 5,
    inner: 2.4,
    cut: fan(0, 0, 5),
    painted: MILK,
  },
])

/** The hole that it fits: a dark one with the same outline, and a slot under it. */
export const holeOf = (shape: number, size: number): Shape[] => [
  {
    points: [-6, 14, 6, 14, 9, 52, -9, 52].map((v) => v * size),
    colors: OPAL,
    isSharp: true,
    light: 1.2,
    outer: 3.4,
  },
  {
    points: headOf(shape).map((v) => v * size),
    colors: OPAL,
    isSharp: true,
    light: 1.2,
    outer: 3.4,
    cut: fan(0, 0, 5),
  },
]
