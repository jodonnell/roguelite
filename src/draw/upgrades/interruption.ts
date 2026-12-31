import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A hand held up, before anybody has got a word out. */
export const interruption = emblem((cut) => {
  cut([-46, -30, 14, -40, 22, -6, -14, -2, -26, 14, -26, -2, -44, -6], {
    colors: ["#5a4a90"],
    light: 0.75,
    isSoft: true,
  })
  for (const [i, x] of [-30, -14, 2].entries()) {
    cut(ellipse(x, -20 - i, 4.5, 4.5, 10), {
      colors: ["#cfc4f0"],
      light: 1,
      lead: 2.5,
    })
  }
  cut(
    [
      8, 48, 4, 22, -4, 6, 4, 0, 13, 10, 11, -22, 19, -24, 23, 0, 25, -28, 33,
      -27, 34, 2, 40, -16, 47, -13, 44, 14, 38, 34, 38, 48,
    ],
    {
      colors: ["#ffb8e0", "#ff9ad0"],
      light: 1.15,
      cut: (_, y) => (y < 8 ? 0 : 1),
    },
  )
  cut([4, 40, 42, 40, 42, 49, 4, 49], { colors: ["#ffd45a"], light: 1.1 })
})
