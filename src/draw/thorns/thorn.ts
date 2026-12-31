import type { Glass } from "../glass/paintPart"

/** So far a thorn stands out from what hurts. Its foot is at 0, 0, and it points up. */
export const THORN_LONG = 21
const HALF = 9

/** Half as pale as the spikes on the floor, which say the same: a foot of rose, a pale tip. */
export const thorn: Glass = [
  {
    points: [
      -HALF,
      3,
      -HALF * 0.5,
      -9,
      0,
      -THORN_LONG,
      HALF * 0.5,
      -9,
      HALF,
      3,
    ],
    colors: ["#fff0d4"],
    isSharp: true,
    light: 1.5,
    outer: 4,
  },
  {
    points: [-HALF, 3, -HALF * 0.62, -5, HALF * 0.62, -5, HALF, 3],
    colors: ["#e8405f"],
    isSharp: true,
    light: 1.2,
    outer: 2.5,
  },
]
