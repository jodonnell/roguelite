import { line, spot, wash } from "@/src/draw/glass/brush"
import { limb } from "@/src/draw/glass/shapes"
import { strips } from "@/src/draw/glass/cuts"
import { emblem } from "./emblem"

/** An open book. One of its corners is turned down, where it is best. */
export const dogEar = emblem((cut) => {
  cut([-48, -20, 0, -10, 48, -20, 48, 36, 0, 44, -48, 36], {
    colors: ["#c43a5a", "#d8506e"],
    light: 0.95,
    cut: (x) => (x < 0 ? 0 : 1),
  })
  cut([-42, -28, -20, -34, 0, -22, 0, 35, -20, 25, -42, 29], {
    colors: ["#fff2d0", "#ffe8b8", "#fffaf0"],
    light: 1.12,
    strokes: [
      // What it says, and a first letter with gold on it
      spot([-37, -19, -29, -22, -29, -13, -37, -10], "#c43a5a"),
      ...[-16, -8, 0, 8, 16].map((y) =>
        line([-24, y - 4, -6, y + 4], 2.4, { paint: "#8a6a9c" }),
      ),
      ...[2, 10, 18].map((y) =>
        line([-37, y - 2, -26, y - 4], 2.4, { paint: "#8a6a9c" }),
      ),
      wash([-3, -18, -3, 32], 8, 0.5),
    ],
    cut: strips(1.45, 13),
    inner: 2,
  })
  cut([0, -22, 20, -34, 28, -32, 42, -14, 42, 29, 20, 25, 0, 35], {
    colors: ["#fffaf0", "#fff2d0", "#ffe8b8"],
    light: 1.15,
    strokes: [
      // And a small drawing of a hen
      spot([12, 4, 18, -2, 22, 5, 32, -2, 33, 8, 25, 14, 15, 12], "#e8901e"),
      ...[20, 26].map((y) =>
        line([8, y + 3, 34, y - 4], 2.4, { paint: "#8a6a9c" }),
      ),
      wash([3, -18, 3, 32], 8, 0.5),
    ],
    cut: strips(1.7, 13),
    inner: 2,
  })
  // The ear itself, in gold
  cut([26, -34, 46, -12, 24, -10], { colors: ["#ffc23a"], light: 1.25 })
  cut(limb([-6, -46, 2, -38, -4, -30], [1, 4, 1]), {
    colors: ["#b8a0ff"],
    light: 1.2,
    lead: 3,
  })
  cut(limb([14, -50, 20, -44, 16, -38], [1, 3, 1]), {
    colors: ["#8ff0d0"],
    light: 1.2,
    lead: 3,
  })
})
