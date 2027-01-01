import { line, ring, spot, wash } from "@/src/draw/glass/brush"
import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A full bowl, still steaming, that the spoon stands up in. */
export const porridge = emblem((cut) => {
  const steam = { colors: ["#f4f0ff"], light: 1, isSoft: true, lead: 3.4 }
  cut(limb([-20, -14, -26, -24, -17, -34, -23, -46], [3, 5, 5, 2]), steam)
  cut(limb([0, -16, -5, -26, 4, -36, -1, -48], [3, 5, 5, 2]), steam)
  cut(limb([16, -4, 34, -44], [4, 4]), {
    colors: ["#c98a4a"],
    light: 0.9,
    lead: 4,
  })
  cut(ellipse(0, -2, 42, 14), {
    colors: ["#ffe6b0", "#ffdb98"],
    light: 1.08,
    cut: fan(-6, 0, 5),
    strokes: [
      // Honey, in a spiral that somebody has taken time for
      line([-22, -1, -10, -8, 8, -7, 14, -1, 2, 4, -8, 1, -2, -3], 4, {
        paint: "#e8901e",
      }),
      wash([-34, 4, 0, 9, 34, 4], 6, 0.45),
    ],
  })
  cut([-44, 0, -30, 9, 0, 13, 30, 9, 44, 0, 38, 24, 20, 40, -20, 40, -38, 24], {
    colors: ["#2fa8b8", "#3fbcc4", "#2690a8"],
    light: 0.95,
    cut: strips(0, 23),
    strokes: [
      // A glaze that has run, and dots around the belly
      line([-42, 8, -28, 17, -14, 17, 0, 21, 14, 17, 28, 17, 42, 8], 3.6, {
        paint: "#c8fff4",
      }),
      ...[-24, -12, 0, 12, 24].map((x) =>
        spot(ring(x, 30 - Math.abs(x) * 0.12, 2.8), "#ffe27a"),
      ),
    ],
  })
  cut([-17, 39, 17, 39, 21, 47, -21, 47], { colors: ["#ffc23e"], light: 1 })
})
