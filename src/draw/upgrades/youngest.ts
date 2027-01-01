import { line, ring, spot } from "@/src/draw/glass/brush"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A chick with a piece of its egg on, and how large its shadow is already. */
export const youngest = emblem((cut) => {
  cut(
    [
      -44, 44, -47, 4, -34, -22, -30, -44, -18, -34, -8, -48, 2, -34, 16, -41,
      18, -22, 38, -14, 24, -4, 42, 20, 40, 44,
    ],
    {
      colors: ["#2a7a4a", "#3a9458"],
      light: 0.8,
      cut: (x) => (x < -4 ? 0 : 1),
    },
  )
  for (const x of [-7, 11]) {
    cut(limb([x, 34, x, 45, x + 8, 46], [3, 3, 2.6]), {
      colors: ["#f5a53a"],
      light: 1.1,
      lead: 3,
    })
  }
  cut(ellipse(0, 18, 24, 21, 18), {
    colors: ["#ffe08a", "#ffd062"],
    light: 1.25,
    cut: (x, y) => (y > 20 + x * 0.3 ? 1 : 0),
    strokes: [
      line([-15, 20, -8, 28, 2, 26], 3, { paint: "#b8641e" }),
      spot(ring(5, 22, 3.6, 2.6), "#ff9a8a"),
    ],
    isSoft: true,
  })
  cut([19, 10, 37, 17, 19, 23], { colors: ["#ff9f32"], light: 1.3, lead: 3 })
  cut(ellipse(9, 12, 4.4, 5.4, 12), {
    colors: ["#2b1a3c"],
    strokes: [spot(ring(10.4, 10, 1.6), "#ffffff")],
    light: 0.4,
    lead: 1.5,
  })
  cut([-24, 8, -20, -8, -6, -15, 11, -12, 21, 1, 11, 0, 5, 7, -3, 0, -12, 9], {
    colors: ["#f8f0ff"],
    light: 1.25,
    lead: 3.4,
  })
})
