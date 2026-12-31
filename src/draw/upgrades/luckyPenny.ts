import { fan } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A penny in the air, with a clover on it, and two more glints. */
export const luckyPenny = emblem((cut) => {
  cut(ellipse(0, 0, 41, 41, 28), {
    colors: ["#e8984a", "#f6b468", "#d47e36"],
    light: 1,
    cut: fan(0, 0, 11),
  })
  cut(ellipse(0, 0, 30, 30, 24), { colors: ["#ffd29a"], light: 1.15 })
  cut([-3, 2, 3, 2, 10, 24, 4, 25], {
    colors: ["#2f8a4a"],
    light: 0.9,
    lead: 3,
  })
  for (const [x, y] of [
    [-10, -9],
    [10, -9],
    [-10, 9],
    [10, 9],
  ]) {
    cut(ellipse(x, y, 10, 10, 12), {
      colors: ["#4ab860", "#7ade7e"],
      light: 1.05,
      lead: 3.4,
    })
  }
})
