import { line, ring, spot } from "@/src/draw/glass/brush"
import { emblem } from "./emblem"

/** A thick vest, sewn all over in squares. */
export const quiltedVest = emblem((cut) => {
  cut(
    [
      -19, -42, -8, -33, 0, -22, 8, -33, 19, -42, 42, -26, 32, 2, 34, 42, -34,
      42, -32, 2, -42, -26,
    ],
    {
      colors: ["#d060c4", "#f08ae0", "#a84aa8", "#ffb0ee"],
      light: 0.95,
      cut: (x, y) =>
        Math.floor((x + y + 200) / 21) * 7 + Math.floor((x - y + 200) / 21),
      inner: 2.6,
      strokes: [
        // A flower is sewn into every other square
        ...[
          [-22, -14],
          [-22, 7],
          [-22, 28],
          [22, -14],
          [22, 7],
          [22, 28],
        ].map(([x, y]) => spot(ring(x, y, 3.4), "#ffe27a")),
        line([-36, -26, -20, -38], 3.6, { paint: "#ffe0f8" }),
        line([36, -26, 20, -38], 3.6, { paint: "#ffe0f8" }),
      ],
    },
  )
  cut([-3, -20, 3, -20, 4, 42, -4, 42], {
    colors: ["#ffd45a"],
    light: 1.1,
    lead: 3.4,
    strokes: [-10, 6, 22, 36].map((y) => spot(ring(0.5, y, 2.4), "#8a4a1e")),
  })
})
