import { line, ring, spot } from "@/src/draw/glass/brush"
import { bricks, fan } from "@/src/draw/glass/cuts"
import { emblem } from "./emblem"

/** A slipper with an iron block for a heel. The floor has noticed. */
export const heavyHeels = emblem((cut) => {
  cut(
    Array.from({ length: 18 }, (_, i) => {
      const turn = (i / 18) * Math.PI * 2
      const far = i % 2 ? 20 : 34
      return [
        -15 + Math.cos(turn) * far * 1.05,
        35 + Math.sin(turn) * far * 0.42,
      ]
    }).flat(),
    {
      colors: ["#fff0b0", "#ffd25a"],
      light: 1.15,
      cut: fan(-15, 35, 4),
      lead: 2.4,
      inner: 1.2,
    },
  )
  cut([-38, -2, 4, -2, 1, 32, -34, 32], {
    colors: ["#7a86a4", "#93a0bc", "#66718f"],
    light: 0.92,
    cut: bricks(22, 17, 1),
    strokes: [
      [-31, 5],
      [-3, 5],
      [-29, 26],
      [-5, 26],
    ].map(([x, y]) => spot(ring(x, y, 2.6), "#e4ecff")),
  })
  cut(
    [
      -38, -2, -36, -34, -24, -38, -14, -18, 14, -8, 40, 6, 47, 20, 40, 26, 16,
      18, 4, -2,
    ],
    {
      colors: ["#8a3f9a", "#a04eae", "#74348a"],
      light: 0.95,
      cut: (x) => (x < -14 ? 0 : x < 16 ? 1 : 2),
      strokes: [
        line([-31, -28, -26, -12, -6, -2, 18, 6, 38, 12], 2.8, {
          paint: "#f4b8ff",
        }),
      ],
      isSoft: true,
    },
  )
  cut([24, -6, 34, -18, 42, -4, 34, 6], {
    colors: ["#ffcf4a"],
    light: 1.1,
    lead: 4,
  })
})
