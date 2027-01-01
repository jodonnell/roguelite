import { line, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A match that was lit, and that nobody looks after. */
export const carelessMatch = emblem((cut) => {
  cut(limb([-30, 46, 6, -6], [6, 6]), {
    colors: ["#e8c48a", "#d8ae70"],
    light: 0.95,
    cut: strips(-0.95, 20),
  })
  cut([-8, 8, -18, -10, -8, -28, 2, -48, 14, -34, 30, -22, 30, 0, 14, 12], {
    colors: ["#ff7a2e", "#ff9440"],
    light: 1.15,
    cut: (x) => (x < 6 ? 0 : 1),
    strokes: [
      line([-10, -12, -4, -26, 4, -40], 3, { paint: "#ffe27a" }),
      line([24, 2, 25, -12, 16, -26], 3, { paint: "#ffe27a" }),
    ],
    isSoft: true,
  })
  cut([-1, 4, -6, -8, 4, -28, 12, -14, 19, -4, 12, 6], {
    colors: ["#ffe27a"],
    light: 1.35,
    strokes: [wash([4, 0, 6, -12], 7, 0.7, "#ffffff")],
    isSoft: true,
    lead: 3.6,
  })
  // What has caught light beside it
  cut([18, 46, 14, 32, 22, 20, 30, 30, 36, 22, 44, 36, 40, 46], {
    colors: ["#3fd0a0", "#62e0b4"],
    light: 1.15,
    cut: (x) => (x < 30 ? 0 : 1),
    isSoft: true,
    lead: 4,
  })
})
