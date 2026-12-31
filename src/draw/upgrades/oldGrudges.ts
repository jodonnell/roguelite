import { bricks } from "@/src/draw/glass/cuts"
import { box, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A list of names that is long, and of which one is crossed out. */
export const oldGrudges = emblem((cut) => {
  cut([-32, -40, 26, -44, 34, 32, 20, 46, -28, 44], {
    colors: ["#ffe9bc", "#fff4d8", "#f4d8a0"],
    light: 1.1,
    cut: bricks(33, 29),
    inner: 1.4,
  })
  for (const [i, long] of [38, 30, 40, 26].entries()) {
    cut(box(-22, -28 + i * 17, long, 6), {
      colors: ["#5a3a6a"],
      light: 0.6,
      lead: 1.5,
    })
  }
  cut(limb([-28, -22, 24, -28], [2.5, 2.5]), {
    colors: ["#ffb02e"],
    light: 1.4,
    lead: 2.5,
  })
  cut([46, -20, 22, 22, 12, 40, 16, 18, 36, -26], {
    colors: ["#6ac0e0", "#ecfaff"],
    light: 1.15,
    cut: (x, y) => (x * 1.7 + y > 58 ? 0 : 1),
  })
})
