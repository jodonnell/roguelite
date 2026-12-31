import type { Glass } from "../glass/paintPart"
import { type CandleName, candles } from "@/src/sim/candles"

/** A small candle with a flame of its own color. It stands on 0, 0. */
const small = (flame: string): Glass => [
  {
    points: [-6, 0, -6, -17, 6, -17, 6, 0],
    colors: ["#fff3dc"],
    isSharp: true,
    light: 1.35,
    outer: 3.6,
  },
  {
    points: [0, -17, -7, -24, -4, -33, 1, -42, 5, -32, 7, -24],
    colors: [flame],
    light: 1.6,
    outer: 3,
  },
]

export const smallCandles = Object.fromEntries(
  Object.entries(candles).map(([name, { flame }]) => [name, small(flame)]),
) as Readonly<Record<CandleName, Glass>>
