import { line, ring, spot } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A pie with a crust like a lattice, still steaming. */
export const warmPie = emblem((cut) => {
  const steam = { colors: ["#f4f0ff"], light: 1, isSoft: true, lead: 3.4 }
  cut(limb([-13, -20, -20, -30, -10, -38, -16, -48], [3, 5, 5, 2]), steam)
  cut(limb([13, -20, 6, -30, 17, -38, 11, -48], [3, 5, 5, 2]), steam)
  cut([-38, 10, 38, 10, 28, 40, -28, 40], {
    colors: ["#46a85a", "#6ac878", "#2f8a4a"],
    light: 0.95,
    cut: (x) => Math.floor((x + 60) / 15),
    strokes: [
      line([-33, 24, 0, 29, 33, 24], 3, { paint: "#e4ffd0" }),
      ...[-22, -7, 8, 23].map((x) => spot(ring(x, 33, 2.2), "#ffe27a")),
    ],
  })
  cut(ellipse(0, 3, 46, 18, 26), {
    colors: ["#f0b45e", "#ffd08a", "#d8903e"],
    light: 1.05,
    cut: fan(0, 3, 14, [40]),
    strokes: Array.from({ length: 26 }, (_, i) => (i / 26) * Math.PI * 2).map(
      (turn) =>
        line(
          [
            Math.cos(turn) * 36,
            3 + Math.sin(turn) * 13,
            Math.cos(turn) * 43,
            3 + Math.sin(turn) * 16,
          ],
          2.2,
          { paint: "#8a4a1e" },
        ),
    ),
  })
  cut(ellipse(0, 1, 29, 9, 20), {
    colors: ["#8258dc", "#ffd08a"],
    light: 1,
    cut: (x, y) =>
      Math.floor((x + y * 2 + 200) / 11) + Math.floor((x - y * 2 + 200) / 11),
    lead: 3.4,
    inner: 1.8,
  })
})
