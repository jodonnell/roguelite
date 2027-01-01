import { line, ring, spot } from "@/src/draw/glass/brush"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A trunk that doesn't shut any more, as there is a light in it. */
export const packedTrunk = emblem((cut) => {
  cut([-42, -8, -46, -26, -34, -44, 34, -44, 46, -26, 42, -8], {
    colors: ["#6a3fae", "#8258dc", "#5a3ab0"],
    strokes: [
      line([-38, -14, 0, -12, 38, -14], 3.4, { paint: "#eab04a" }),
      line([-31, -39, 0, -40, 31, -39], 2.6, { paint: "#d8c4ff" }),
    ],
    light: 1,
    cut: (x) => Math.floor((x + 100) / 28),
  })
  for (const [x, y, size, color] of [
    [-20, -2, 13, "#ffd45a"],
    [2, -9, 15, "#7ae8e0"],
    [23, -1, 12, "#ff9eea"],
  ] as const) {
    cut(ellipse(x, y, size, size, 14), {
      colors: [color, "#fffbe8"],
      light: 1.45,
      cut: (px, py) => (px - x + (y - py) > size * 0.5 ? 1 : 0),
      isSoft: true,
      lead: 3.4,
    })
  }
  cut([-44, 4, 44, 4, 40, 43, -40, 43], {
    colors: ["#8258dc", "#9a72ea", "#6a44c4"],
    light: 1.05,
    cut: (x) => Math.floor((x + 100) / 28),
  })
  for (const x of [-29, 18]) {
    cut([x, 4, x + 11, 4, x + 11, 43, x, 43], {
      colors: ["#eab04a"],
      strokes: [11, 24, 37].map((y) => spot(ring(x + 5.5, y, 2.2), "#6a3a1e")),
      light: 1.15,
      lead: 3,
    })
  }
  cut([-8, 0, 8, 0, 8, 15, 0, 21, -8, 15], {
    colors: ["#ffe08a"],
    strokes: [
      spot(ring(0, 7, 2.8), "#4a2450"),
      line([0, 8, 0, 15], 3.4, { paint: "#4a2450" }),
    ],
    light: 1.3,
    lead: 3,
  })
})
