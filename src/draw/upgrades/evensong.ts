import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A sword that rings like a bell, or a bell that is hung on a sword. */
export const evensong = emblem((cut) => {
  for (const side of [-1, 1]) {
    for (const far of [28, 42]) {
      cut(
        limb(
          [side * far * 0.8, -26, side * far, -4, side * far * 0.8, 18],
          [2, 5, 2],
        ),
        { colors: ["#ffe08a"], light: 1.4, isSoft: true, lead: 3 },
      )
    }
  }
  cut([-7, 30, -6, -30, 0, -47, 6, -30, 7, 30], {
    colors: ["#f0f8ff", "#c4dcf4"],
    light: 1.2,
    cut: (x) => (x < 0 ? 0 : 1),
  })
  cut([-18, 14, -13, -12, 0, -20, 13, -12, 18, 14, 24, 24, -24, 24], {
    colors: ["#ffc23e", "#ffd86a"],
    light: 1.15,
    cut: (x) => (x < 2 ? 0 : 1),
  })
  cut([-5, 26, 5, 26, 5, 47, -5, 47], { colors: ["#8a5ac8"], light: 1 })
})
