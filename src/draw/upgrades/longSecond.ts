import { line } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A clock whose hand is held back by a drop that doesn't fall. */
export const longSecond = emblem((cut) => {
  cut(ellipse(0, 0, 46, 46, 30), {
    colors: ["#15798a", "#1e8ea0"],
    light: 0.95,
    cut: fan(0, 0, 12),
    isSoft: true,
  })
  cut(ellipse(0, 0, 33, 33, 26), {
    colors: ["#d8fff8", "#f4fffc"],
    strokes: [
      ...[0, 1, 2, 3]
        .map((i) => (i / 4) * Math.PI * 2)
        .map((turn) =>
          line(
            [
              Math.cos(turn) * 22,
              Math.sin(turn) * 22,
              Math.cos(turn) * 29,
              Math.sin(turn) * 29,
            ],
            4,
            { paint: "#c07a1e" },
          ),
        ),
      // It has an eye on whoever is late
      line([-16, 15, 0, 22, 12, 17], 2.6, { paint: "#15506a" }),
    ],
    light: 1.2,
    cut: fan(0, 0, 4),
    isSoft: true,
  })
  for (let i = 0; i < 12; i += 1) {
    const turn = (i / 12) * Math.PI * 2
    cut(ellipse(Math.cos(turn) * 39.5, Math.sin(turn) * 39.5, 3, 3, 8), {
      colors: ["#ffd45a"],
      light: 1.3,
      lead: 1.4,
    })
  }
  cut(limb([0, 0, -13, -11], [4, 3]), { colors: ["#15506a"], lead: 2 })
  // The long hand is bent, as somebody hangs on to it.
  cut(limb([0, 0, 13, -9, 21, -4, 24, 8], [4, 3.4, 3, 2.4]), {
    colors: ["#15506a"],
    lead: 2,
    isSoft: true,
  })
  cut([24, 6, 32, 20, 24, 29, 16, 20], {
    colors: ["#7ae8e0"],
    light: 1.4,
    lead: 3,
    isSoft: true,
  })
})
