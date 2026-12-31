import type { Glass } from "../glass/paintPart"

/** So far a thorn stands out from what hurts. Its foot is at 0, 0, and it points up. */
export const THORN_LONG = 22
const HALF = 9

/** Pale all through, as the tips of the spikes on the floor: they say the same. */
export const thorn: Glass = [
  {
    points: [-HALF, 4, -3, -9, 0, -THORN_LONG, 3, -9, HALF, 4],
    colors: ["#fff0d4", "#ffd9b0"],
    isSharp: true,
    light: 1.6,
    cut: (x) => (x < 0 ? 0 : 1),
    inner: 0,
    outer: 3,
  },
]
