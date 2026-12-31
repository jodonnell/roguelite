import { strips } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Hoops of iron under a frill, with rivets. */
export const ironPetticoat = emblem((cut) => {
  cut([-15, -42, 15, -42, 24, -14, 44, 32, -44, 32, -24, -14], {
    colors: ["#8ea2cc", "#c4d0ea", "#7388b8"],
    light: 0.95,
    cut: (x, y) => Math.floor((y + 60) / 18) * 5 + Math.floor((x + 200) / 24),
  })
  cut([-18, -47, 18, -47, 17, -36, -17, -36], {
    colors: ["#f08ae0"],
    light: 1.05,
    lead: 4,
  })
  cut(
    [
      -46, 30, 46, 30, 48, 42, 36, 47, 24, 41, 12, 47, 0, 41, -12, 47, -24, 41,
      -36, 47, -48, 42,
    ],
    { colors: ["#ff9eea", "#ffc8f4"], light: 1.1, cut: strips(0, 24) },
  )
  for (const [x, y] of [
    [-13, -9],
    [13, -9],
    [-21, 14],
    [0, 14],
    [21, 14],
  ]) {
    cut(ellipse(x, y, 4, 4, 8), { colors: ["#f4f8ff"], light: 1.2, lead: 2.4 })
  }
})
