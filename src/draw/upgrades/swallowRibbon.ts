import { line, ring, spot } from "@/src/draw/glass/brush"
import { limb } from "@/src/draw/glass/shapes"
import { strips } from "@/src/draw/glass/cuts"
import { emblem } from "./emblem"

/** A swallow, off with somebody's ribbon. */
export const swallowRibbon = emblem((cut) => {
  const blue = { colors: ["#3f62d4", "#5478e4", "#3450b8"], light: 0.95 }
  cut(limb([12, -2, -6, 20, -26, 14, -30, 34, -48, 40], [4, 7, 7, 7, 3]), {
    colors: ["#ff6a9a", "#ff86ac"],
    light: 1.05,
    cut: strips(0.4, 19),
    strokes: [
      line([10, 0, -6, 17, -25, 11, -32, 31, -45, 38], 2.4, {
        paint: "#ffe0ec",
      }),
    ],
    isSoft: true,
  })
  cut([-12, -4, -48, -20, -30, -8, -46, 2, -10, 8], blue)
  cut([-6, -2, -26, -46, 14, -18, 14, 0], {
    ...blue,
    cut: strips(1, 20),
    strokes: [
      line([-20, -38, -8, -18, 4, -8], 2.6, { paint: "#b8ccff" }),
      line([-8, -28, 2, -14], 2.4, { paint: "#b8ccff" }),
    ],
  })
  cut([4, 4, 4, 46, 26, 12, 22, -2], {
    ...blue,
    cut: strips(-1, 20),
    strokes: [line([7, 40, 12, 20, 18, 6], 2.6, { paint: "#b8ccff" })],
  })
  cut([-16, 0, 4, -12, 26, -18, 38, -12, 34, 0, 18, 10, -4, 10], {
    colors: ["#4a6ede", "#3f62d4"],
    light: 0.95,
    cut: (x) => (x < 8 ? 0 : 1),
    strokes: [
      line([-10, 7, 6, 5, 20, 7], 4, { paint: "#e4ecff" }),
      spot(ring(31, -11, 2.8), "#1a1030"),
      spot(ring(32, -12, 1), "#ffffff"),
    ],
    isSoft: true,
  })
  cut([22, -4, 36, -8, 34, 1, 22, 8], {
    colors: ["#ff8a5a"],
    light: 1.05,
    lead: 3.4,
  })
  cut([36, -13, 49, -9, 36, -5], {
    colors: ["#ffd04a"],
    light: 1.05,
    lead: 3.4,
  })
})
