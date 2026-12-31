import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A foxglove that sticks its tongue out, with thorns all along it. */
export const rudeFlowers = emblem((cut) => {
  cut(limb([-6, 48, -14, 20, -6, -8], [5, 5, 4]), {
    colors: ["#4ab05a"],
    light: 1,
    isSoft: true,
  })
  for (const [x, y, way] of [
    [-13, 30, -1],
    [-9, 16, 1],
    [-12, 6, -1],
  ]) {
    cut([x, y - 6, x + way * 17, y - 9, x, y + 5], {
      colors: ["#c8f07a"],
      light: 1.2,
      lead: 3,
    })
  }
  cut([-26, -20, -10, -46, 18, -42, 44, -30, 40, 4, 14, 8, -14, 2], {
    colors: ["#d86ae0", "#f09af0", "#b84ac8"],
    light: 1.1,
    isSoft: true,
    cut: (x, y) => (x > 24 ? 1 : y < -24 ? 2 : 0),
  })
  cut([14, -26, 36, -24, 34, -2, 16, -2], {
    colors: ["#5a2080"],
    light: 0.6,
    isSoft: true,
    lead: 3,
  })
  cut(limb([24, -10, 34, 10, 30, 26], [6, 6, 3]), {
    colors: ["#ffb8d8"],
    light: 1.25,
    isSoft: true,
    lead: 3,
  })
})
