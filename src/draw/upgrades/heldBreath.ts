import { fan } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A round face that holds its breath, and a drop that hangs still before it. */
export const heldBreath = emblem((cut) => {
  cut(ellipse(0, 0, 47, 47, 28), {
    colors: ["#2f5a9c", "#3a6ab0"],
    light: 0.8,
    cut: fan(0, 0, 12),
  })
  cut(ellipse(0, 6, 34, 32, 24), {
    colors: ["#ffd8a8", "#ffc890"],
    light: 1.1,
    cut: (x, y) => (Math.abs(x) > 17 && y > 6 ? 1 : 0),
  })
  for (const side of [-1, 1]) {
    cut(ellipse(side * 12, -4, 6, 8, 12), {
      colors: ["#1c1440"],
      light: 0.4,
      lead: 2.5,
    })
  }
  cut(ellipse(0, 20, 5, 4, 10), { colors: ["#8a3a5a"], light: 0.7, lead: 3 })
  cut([0, -48, 9, -32, 0, -24, -9, -32], {
    colors: ["#c4f4ff"],
    light: 1.5,
    isSoft: true,
  })
})
