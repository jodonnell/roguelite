import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Two that put their heads together, over a blade that can't keep a secret. */
export const gossip = emblem((cut) => {
  for (const side of [-1, 1]) {
    cut(ellipse(side * 27, 4, 19, 22, 18), {
      colors: side < 0 ? ["#8a9cf0"] : ["#c89af0"],
      light: 0.95,
      isSoft: true,
    })
    cut(ellipse(side * 19, 0, 5, 6, 10), {
      colors: ["#fff6c8"],
      light: 1.4,
      lead: 2.5,
    })
  }
  // What is said goes from one to the other.
  cut(limb([-26, -24, 0, -40, 26, -24], [4, 7, 4]), {
    colors: ["#ffd45a"],
    light: 1.3,
    isSoft: true,
  })
  cut([-6, 48, 6, 48, 7, 4, 0, -20, -7, 4], {
    colors: ["#f0f8ff", "#c4dcf4"],
    light: 1.15,
    cut: (x) => (x < 0 ? 0 : 1),
  })
  cut([-18, 26, 18, 26, 18, 33, -18, 33], { colors: ["#ffc23e"], light: 1 })
})
