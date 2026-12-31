import { fan } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A brass button with four holes. */
export const oneMoreButton = emblem((cut) => {
  cut(ellipse(0, 0, 42, 42, 28), {
    colors: ["#ffcf4a", "#f0b030", "#ffe07a"],
    light: 1.15,
    cut: fan(0, 0, 10),
  })
  cut(ellipse(0, 0, 27, 27, 22), { colors: ["#ffe492"], light: 1.3 })
  for (const [x, y] of [
    [-9, -9],
    [9, -9],
    [-9, 9],
    [9, 9],
  ]) {
    cut(ellipse(x, y, 5, 5, 10), { colors: ["#4a2e5a"], light: 0.5, lead: 2 })
  }
})
