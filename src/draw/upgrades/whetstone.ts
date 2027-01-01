import { line } from "@/src/draw/glass/brush"
import { bricks, strips } from "@/src/draw/glass/cuts"
import { emblem } from "./emblem"

/** A blade, drawn over a stone that lies in the river. */
export const whetstone = emblem((cut) => {
  cut([-46, 10, -26, -6, 8, -10, 40, 0, 47, 18, 30, 32, -20, 34, -42, 26], {
    colors: ["#8a86a8", "#9a98b8", "#77749a"],
    light: 0.9,
    cut: bricks(34, 20, 2),
    strokes: [
      line([-32, 8, -18, 2, -4, 3], 2.4, { paint: "#e0e0f4" }),
      line([22, 8, 32, 12, 38, 20], 2.6),
    ],
    isSoft: true,
  })
  const wave = [-50, 30, -34, 24, -17, 31, 0, 24, 17, 31, 34, 24, 50, 30]
  cut([...wave, 40, 46, -40, 46], {
    colors: ["#4ad0e0", "#7ae4ec", "#34b4d4"],
    light: 1,
    cut: strips(0.5, 22),
    strokes: [
      line([-44, 37, -30, 33, -16, 38, 0, 33, 16, 38, 30, 33, 44, 37], 3, {
        paint: "#f0fffc",
      }),
    ],
    isSoft: true,
  })
  cut([-24, 18, -32, 8, 28, -42, 46, -47, 40, -29], {
    colors: ["#f0f8ff", "#d4e8fa"],
    light: 1.1,
    cut: (x, y) => (x + y * 1.18 > -5 ? 0 : 1),
    strokes: [
      // The edge, where it is sharp already
      line([-25, 10, 2, -14, 30, -38, 43, -45], 3, { paint: "#ffffff" }),
      line([-20, 15, 8, -7, 36, -29], 2.6, { paint: "#6a86c8" }),
    ],
    inner: 2.4,
  })
  cut([-36, 1, -28, -6, -14, 14, -21, 20], { colors: ["#ffc23e"], light: 1 })
  cut([-46, 24, -36, 11, -25, 22, -36, 34], {
    colors: ["#a5533a"],
    strokes: [line([-41, 20, -33, 29], 2.4), line([-37, 15, -29, 25], 2.4)],
    light: 0.9,
  })
})
