import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A horseshoe on its way, with lines behind it. */
export const looseShoe = emblem((cut) => {
  for (const [y, long] of [
    [-24, 22],
    [4, 14],
    [30, 24],
  ]) {
    cut(limb([-46, y, -46 + long, y], [1.5, 4]), {
      colors: ["#fff2c0"],
      light: 1.35,
      lead: 3,
    })
  }
  cut(
    limb(
      [-10, -30, 20, -36, 38, -14, 38, 12, 20, 34, -10, 30],
      [8, 10, 11, 11, 10, 8],
    ),
    {
      colors: ["#ffcf4a", "#ffe07a", "#f0b035"],
      light: 1.3,
      isSoft: true,
      cut: (x, y) => (x > 22 ? 1 : y < 0 ? 0 : 2),
    },
  )
  for (const [x, y] of [
    [8, -33],
    [36, -1],
    [8, 32],
  ]) {
    cut(ellipse(x, y, 3.5, 3.5, 8), {
      colors: ["#6a4030"],
      light: 0.5,
      lead: 0,
    })
  }
})
