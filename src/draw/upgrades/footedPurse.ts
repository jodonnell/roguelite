import { line, spot } from "@/src/draw/glass/brush"
import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A purse in boots, on its way home, with a coin that has to run after it. */
export const footedPurse = emblem((cut) => {
  const boot = { light: 1, lead: 4, cut: strips(0, 20), isSoft: true }
  // One leg is far behind it, and the other ahead.
  cut(limb([-9, 20, -20, 32, -33, 31], [5, 5, 5]), {
    colors: ["#e2a24a"],
    light: 0.95,
    lead: 4,
  })
  cut([-30, 23, -38, 22, -47, 32, -46, 42, -38, 45, -30, 36], {
    ...boot,
    colors: ["#2f8fa8"],
    strokes: [line([-36, 26, -43, 33, -42, 39], 2.4, { paint: "#a8ecf4" })],
  })
  cut(limb([9, 20, 19, 29, 18, 38], [5, 5, 5]), {
    colors: ["#f0b45a"],
    light: 1.05,
    lead: 4,
  })
  cut([12, 32, 25, 32, 28, 38, 42, 41, 43, 48, 12, 48], {
    ...boot,
    colors: ["#3aa8c0"],
    strokes: [
      line([15, 35, 24, 35], 2.6, { paint: "#c4f6fa" }),
      line([14, 45, 41, 45], 2.4, { paint: "#1c5470" }),
    ],
  })
  cut(ellipse(-37, -4, 9, 9, 16), {
    colors: ["#ffd84a"],
    light: 1.15,
    lead: 4,
    strokes: [
      line([-37, -9, -37, 1], 2.4, { paint: "#a8641c" }),
      spot([-34, -8, -32, -6, -33, -4], "#fffbe0"),
    ],
  })
  cut(
    [
      -12, -24, 4, -20, 22, -27, 19, -10, 35, 6, 31, 22, 14, 28, -12, 27, -24,
      18, -22, 2, -7, -11,
    ],
    {
      colors: ["#4fa05a", "#5cb268", "#3f8a4e"],
      light: 0.95,
      cut: fan(4, -34, 24),
      strokes: [
        line([-4, -14, -12, 2, -16, 15], 2.4, { paint: "#256a48" }),
        line([20, -13, 27, 4, 24, 16], 2.6, { paint: "#b4f0a8" }),
      ],
      isSoft: true,
    },
  )
  cut([-16, -40, -4, -34, 6, -43, 14, -35, 28, -42, 20, -22, -6, -19], {
    colors: ["#6cc078", "#5cb268"],
    light: 1.05,
    cut: fan(6, -14, 13),
    strokes: [
      line([-3, -25, -8, -35], 2.2, { paint: "#2f7a50" }),
      line([14, -26, 21, -37], 2.4, { paint: "#d4ffc4" }),
    ],
  })
  cut(limb([-9, -18, 6, -15, 21, -21], [5, 5, 5]), {
    colors: ["#ffc23e", "#ffd66a"],
    light: 1.05,
    cut: strips(0, 15),
  })
  cut(ellipse(7, 7, 10, 10, 16), {
    colors: ["#ffd84a"],
    light: 1.1,
    strokes: [
      line([7, 1, 7, 13], 2.6, { paint: "#a8641c" }),
      spot([11, 1, 14, 3, 12, 6], "#fffbe0"),
    ],
  })
})
