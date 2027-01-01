import { line } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A boot with nothing under it but a cloud. */
export const cloudBoots = emblem((cut) => {
  cut([-20, -36, 10, -36, 9, -8, 30, 0, 42, 12, 40, 24, -20, 24], {
    colors: ["#c4583a", "#d86a44", "#b04a36"],
    light: 0.95,
    cut: (x, y) => (y < -8 ? 0 : x < 8 ? 1 : 2),
    strokes: [
      // Laces, and a seam over the toes
      ...[-22, -12, -2].map((y) =>
        line([-4, y - 3, 7, y + 2], 3, { paint: "#ffe6b0" }),
      ),
      line([26, 1, 24, 11, 30, 20], 2.6, { paint: "#5a2038" }),
      line([-18, 17, 38, 17], 3.4, { paint: "#5a2038" }),
    ],
  })
  cut([-25, -47, 15, -47, 13, -32, -23, -32], {
    colors: ["#ffd060"],
    strokes: [-17, -8, 1, 9].map((x) =>
      line([x, -45, x - 2, -34], 2.4, { paint: "#b8741e" }),
    ),
    light: 1.05,
  })
  const wool = { colors: ["#ffffff", "#e4f4ff", "#cfe8fc"], light: 1.05 }
  for (const [x, y, size] of [
    [-34, 26, 15],
    [34, 27, 15],
    [-14, 33, 17],
    [14, 34, 17],
  ]) {
    cut(ellipse(x, y, size, size * 0.86), { ...wool, cut: fan(x, y, 3) })
  }
})
