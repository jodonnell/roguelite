import { between, line, ring, spot } from "../../../glass/brush"
import type { Glass } from "../../../glass/paintPart"
import { oval } from "../../faces"
import { CREAM, YARN, YARN_DEEP, YARN_HIGH } from "./glass"

/*
 * What becomes of her things by the finds that only she is offered.
 */

export const BIG_BALL = 58
/** A ball of yarn that somebody fits into, around 0, 0. */
export const bigBall: Glass = [
  {
    points: oval(0, 0, BIG_BALL),
    colors: [YARN],
    light: 1.12,
    outer: 6,
    painted: {
      deep: YARN_DEEP,
      high: YARN_HIGH,
      round: 34,
      strokes: between(
        [-57, -12, -34, -44, 12, -57],
        [-38, 44, 8, 14, 56, 14],
        12,
        (points, i) => line(points, i % 3 ? 2 : 3.2, { strength: 0.6 }),
      ),
    },
  },
  {
    // The last turns go over all the others.
    points: [-8, -57, 22, -53, 46, -34, 57, -4, 50, 28, 34, 46, 22, 20, 6, -18],
    colors: ["#ff96e2"],
    light: 1.2,
    outer: 4,
    painted: {
      deep: YARN_DEEP,
      high: CREAM,
      round: 18,
      strokes: between(
        [0, -52, 20, -6, 36, 38],
        [26, -48, 46, -14, 48, 24],
        5,
        (points, i) => line(points, i % 2 ? 1.8 : 2.8, { strength: 0.6 }),
      ),
    },
  },
]

const GOLD = "#ffc648"
const GOLD_DEEP = "#a8582a"
const GOLD_HIGH = "#fff0b0"

/** Its dimples, in rows that go round it. */
const dimples = [-34, -16, 2, 20].flatMap((y, row) => {
  const wide = 30 + row * 5
  return Array.from({ length: 5 }, (_, i) => {
    const x = (((i + (row % 2) / 2) / 4.5) * 2 - 1) * wide
    return spot(ring(x, y, 4, 4.6).slice(0, 24), GOLD_DEEP, { strength: 0.75 })
  })
})

/** A thimble with its opening down, around 0, 0. */
export const bigThimble: Glass = [
  {
    points: [
      -44, 44, -36, -30, -28, -50, -10, -60, 10, -60, 28, -50, 36, -30, 44, 44,
    ],
    colors: [GOLD],
    light: 1.12,
    outer: 6,
    painted: {
      deep: GOLD_DEEP,
      high: GOLD_HIGH,
      round: 26,
      strokes: dimples,
    },
  },
  {
    points: [-52, 38, 52, 38, 56, 50, 50, 62, -50, 62, -56, 50],
    colors: ["#ffd970"],
    light: 1.2,
    outer: 5,
    painted: {
      deep: GOLD_DEEP,
      high: GOLD_HIGH,
      strokes: [line([-46, 50, 0, 53, 46, 50], 2, { strength: 0.6 })],
    },
  },
]
