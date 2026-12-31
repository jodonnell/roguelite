import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Two notes on one beam. One is gold, the other blue, and they agree. */
export const duet = emblem((cut) => {
  const gold = { colors: ["#ffcf4a", "#ffe28a"], light: 1.12 }
  const blue = { colors: ["#5a9af4", "#8abcff"], light: 1.08 }
  cut(limb([-14, 26, -14, -30], [4.5, 4.5]), gold)
  cut(limb([32, 18, 32, -40], [4.5, 4.5]), blue)
  cut([-19, -32, 37, -45, 37, -27, -19, -14], {
    colors: ["#ffcf4a", "#b8d88a", "#5a9af4"],
    light: 1.1,
    cut: (x) => (x < 1 ? 0 : x < 18 ? 1 : 2),
  })
  cut(ellipse(-27, 29, 18, 14, 18), {
    ...gold,
    cut: (x, y) => (x + y < 0 ? 0 : 1),
  })
  cut(ellipse(19, 21, 18, 14, 18), {
    ...blue,
    cut: (x, y) => (x + y < 38 ? 0 : 1),
  })
})
