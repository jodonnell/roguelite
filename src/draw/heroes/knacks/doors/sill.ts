import type { Glass } from "@/src/draw/glass/paintPart"

/** Half as wide as it is painted. */
export const SILL_HALF = 145

/** Light under a door that creaks: as far as it lies, the door will hit. */
export const sill: Glass = [
  {
    points: [
      -SILL_HALF,
      0,
      -SILL_HALF + 12,
      -9,
      SILL_HALF - 12,
      -9,
      SILL_HALF,
      0,
      SILL_HALF - 14,
      5,
      -SILL_HALF + 14,
      5,
    ],
    colors: ["#ffb83e"],
    light: 1.15,
    outer: 3.4,
    inner: 2.4,
    cut: (x) => Math.round(x / 58),
    painted: { deep: "#d8743a", high: "#ffe88a", round: 5 },
  },
]
