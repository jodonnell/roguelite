import { line } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A bell to wear, just after somebody has knocked. */
export const politeHelm = emblem((cut) => {
  for (const side of [-1, 1]) {
    const sound = { colors: ["#fff2b8"], light: 1.25, lead: 3.4 }
    cut(limb([side * 38, -20, side * 43, 0, side * 38, 18], [2, 4, 2]), sound)
    cut(
      limb([side * 29, -40, side * 38, -33, side * 43, -28], [2, 3, 2]),
      sound,
    )
  }
  cut(
    [
      -9, -45, 9, -45, 11, -36, 22, -26, 26, -4, 28, 18, 36, 32, -36, 32, -28,
      18, -26, -4, -22, -26, -11, -36,
    ],
    {
      colors: ["#e0963a", "#f4b050", "#c87e2c"],
      light: 1,
      cut: strips(0.12, 19),
      strokes: [
        // Oak leaves, engraved
        line([-22, 24, -8, 19, 0, 24, 8, 19, 22, 24], 3, { paint: "#6a2c38" }),
        line([-16, -22, 0, -26, 16, -22], 3, { paint: "#6a2c38" }),
        line([12, -32, 19, -22, 22, -8], 3, { paint: "#fff0c0" }),
      ],
    },
  )
  cut([-19, -8, 19, -8, 17, 6, -17, 6], {
    colors: ["#1a1430"],
    light: 0.35,
    lead: 4,
  })
  for (const x of [-8, 8]) {
    cut([x - 4, -4, x + 4, -4, x + 4, 3, x - 4, 3], {
      colors: ["#fffbe8"],
      light: 1.4,
      lead: 1.6,
    })
  }
  cut([-40, 31, 40, 31, 42, 43, -42, 43], {
    colors: ["#ffd45a", "#ffc23e"],
    light: 1.1,
    cut: strips(0, 21),
    lead: 4,
  })
})
