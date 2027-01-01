import { line, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A jar with lights in it, and one that has found out about the lid. */
export const fireflyJar = emblem((cut) => {
  cut(
    [
      -20, -20, 20, -20, 20, -14, 32, -4, 32, 38, 24, 47, -24, 47, -32, 38, -32,
      -4, -20, -14,
    ],
    {
      colors: ["#5aa8b8", "#6ebccc", "#4a96aa"],
      light: 0.85,
      cut: strips(0.25, 22),
      strokes: [
        // Where the glass is thick, and the light that they make in it
        line([-26, 2, -26, 34], 4, { paint: "#e4fffa" }),
        wash([-13, 26, 13, 12], 18, 0.5, "#c8f04a"),
        line([-16, 43, 16, 43], 3, { paint: "#1e5068" }),
      ],
    },
  )
  cut(limb([-24, -26, 18, -40], [6, 6]), {
    colors: ["#e4ac42", "#f4c05a"],
    light: 1,
    cut: strips(0, 16),
    lead: 4,
  })
  for (const [x, y, size] of [
    [-13, 24, 9],
    [13, 10, 8],
    [37, -34, 8],
  ]) {
    cut([x - 2, y - 3, x - 13, y - 15, x - 1, y - 15, x + 5, y - 4], {
      colors: ["#e8fff0"],
      light: 1.1,
      lead: 3,
    })
    cut(ellipse(x, y, size, size * 0.86, 14), {
      colors: ["#e4ff7a"],
      light: 1.45,
      lead: 3.4,
    })
  }
})
