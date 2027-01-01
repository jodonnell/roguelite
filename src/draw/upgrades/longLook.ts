import { line } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Spectacles that have seen everything, and now see you. */
export const longLook = emblem((cut) => {
  const gold = { colors: ["#ffc84a"], light: 1.05, lead: 4 }
  cut(limb([-38, -24, -26, -34, -12, -32], [3, 4, 3]), {
    colors: ["#e4e4f0"],
    light: 1,
    lead: 3.4,
  })
  cut(limb([38, -30, 26, -34, 12, -26], [3, 4, 3]), {
    colors: ["#e4e4f0"],
    light: 1,
    lead: 3.4,
  })
  cut(limb([-8, 2, 0, -5, 8, 2], [4, 4, 4]), gold)
  for (const side of [-1, 1]) {
    const x = side * 24
    cut(ellipse(x, 6, 23, 23, 22), { ...gold, cut: fan(x, 6, 6) })
    cut(ellipse(x, 6, 16, 16, 20), {
      colors: ["#bfe8ff", "#e4f6ff", "#a4d8f8"],
      light: 1.15,
      cut: (px, py) => Math.floor((px + py + 100) / 14) % 3,
      strokes: [
        line([x - 10, 2, x - 5, -6, x + 3, -8], 3.4, { paint: "#ffffff" }),
        line([x - 8, 16, x, 19, x + 9, 14], 2.6, { paint: "#3a6a9c" }),
      ],
      lead: 3.4,
    })
    cut(ellipse(x + 2, 8, 6, 7, 12), {
      colors: ["#1a1430"],
      light: 0.35,
      lead: 2,
    })
  }
  // The point of her rapier, for those who come closer
  cut(limb([-46, 44, 34, 40, 48, 38], [3, 3, 0.5]), {
    colors: ["#f4f8ff"],
    light: 1.25,
    lead: 3.6,
  })
  cut(limb([-30, 34, -30, 50], [4, 4]), gold)
})
