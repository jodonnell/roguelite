import { line, ring, spot } from "@/src/draw/glass/brush"
import { emblem } from "./emblem"

/** A great open hand, and how small somebody is who stands in it. */
export const helpingHand = emblem((cut) => {
  cut(
    [
      -46, 6, -36, -2, -24, 10, -26, -34, -16, -38, -10, -4, -8, -44, 3, -46, 6,
      -5, 12, -40, 22, -37, 21, 0, 30, -24, 39, -19, 34, 20, 22, 42, -14, 44,
      -30, 28,
    ],
    {
      colors: ["#e07ad0", "#f09ae0", "#c85ab8"],
      light: 1.1,
      cut: (x, y) => (y < 2 ? 1 : x < -8 ? 0 : 2),
      strokes: [
        // The lines that one reads the future from
        line([-24, 14, -12, 20, -6, 34], 2.8, { paint: "#7a2a78" }),
        line([12, 10, 22, 8, 30, 10], 2.8, { paint: "#7a2a78" }),
        line([14, 30, 22, 26, 26, 18], 2.6, { paint: "#7a2a78" }),
        ...[
          [-18, -32],
          [-2, -38],
          [15, -34],
          [31, -16],
        ].map(([x, y]) => spot(ring(x, y, 3.4, 4), "#ffe0f8")),
      ],
    },
  )
  cut([-10, 48, -14, 38, 24, 36, 22, 48], { colors: ["#ffd45a"], light: 1.1 })
  cut([-2, 28, -4, 14, 3, 8, 10, 14, 8, 28], {
    colors: ["#fffbe0"],
    light: 1.5,
    isSoft: true,
    lead: 3,
  })
})
