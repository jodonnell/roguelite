import { strips } from "@/src/draw/glass/cuts"
import { box, ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A door, and a mat before it that has teeth. */
export const welcomeMat = emblem((cut) => {
  cut([-24, 14, -24, -30, 0, -47, 24, -30, 24, 14], {
    colors: ["#4aa88a", "#5abf9e"],
    light: 1,
    cut: (x) => (x < 0 ? 0 : 1),
  })
  cut(ellipse(12, -8, 5, 5, 10), { colors: ["#ffd45a"], light: 1.4, lead: 3 })
  cut([-34, 14, 34, 14, 48, 44, -48, 44], {
    colors: ["#c8864a", "#d89a5a"],
    light: 1,
    cut: strips(0, 11),
  })
  for (const x of [-24, -8, 8, 24]) {
    cut([x - 7, 26, x + 7, 26, x, 38], {
      colors: ["#fffbe8"],
      light: 1.3,
      lead: 2.5,
    })
  }
  cut(box(-30, 18, 60, 5), { colors: ["#ffe2a0"], light: 1.1, lead: 2 })
})
