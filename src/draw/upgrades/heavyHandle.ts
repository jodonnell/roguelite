import { line, spot } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A hammer that is far too large for its handle. */
export const heavyHandle = emblem((cut) => {
  cut(limb([-30, 42, 8, -14], [7, 6]), {
    colors: ["#a8683a", "#c98a4a"],
    light: 0.9,
    cut: strips(-0.98, 14),
    strokes: [0, 1, 2, 3].map((i) =>
      line([-31 + i * 6, 28 - i * 8.8, -19 + i * 6, 34 - i * 8.8], 3, {
        paint: "#ffd88a",
      }),
    ),
  })
  cut([-24, -32, 2, -48, 44, 4, 18, 20], {
    colors: ["#b4c4e4", "#dfe8f6", "#8ea2cc"],
    light: 1.05,
    cut: strips(0.89, 22),
    strokes: [
      // Its maker has signed it with a star
      spot(
        Array.from(
          { length: 10 },
          (_, i) => (i / 10) * Math.PI * 2 - 0.6,
        ).flatMap((turn, i) => {
          const far = i % 2 ? 3.6 : 9
          return [10 + Math.cos(turn) * far, -14 + Math.sin(turn) * far]
        }),
        "#ffcf4a",
        { soft: 0.5 },
      ),
      line([-17, -32, 2, -44], 3, { paint: "#ffffff" }),
      line([18, 13, 37, 2], 3, { paint: "#4a5688" }),
    ],
  })
  cut(ellipse(-32, 43, 8, 8, 12), { colors: ["#ffc93c"], light: 1.1, lead: 4 })
})
