import { line, ring, spot } from "@/src/draw/glass/brush"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A bee with a nightcap on. It has been asleep until now. */
export const sixthBee = emblem((cut) => {
  for (const [x, y, turn] of [
    [-20, -14, -0.5],
    [6, -20, 0.2],
  ]) {
    cut(limb([x + 8, 6, x + turn * 14, y - 16], [6, 13]), {
      colors: ["#dcf6ff"],
      strokes: [
        line([x + 8, 2, x + turn * 9 + 2, y - 6, x + turn * 14, y - 22], 2.4, {
          paint: "#5a8ab0",
        }),
      ],
      light: 1.15,
      isSoft: true,
    })
  }
  cut(ellipse(-4, 16, 38, 25, 26), {
    colors: ["#ffcf3e", "#5a3a4a"],
    light: 1.15,
    cut: (x) => (Math.floor((x + 60) / 13) % 2 ? 0 : 1),
  })
  cut(ellipse(30, 8, 17, 18, 18), {
    colors: ["#ffd86a"],
    light: 1.2,
    strokes: [
      spot(ring(22, 15, 3.6, 2.6), "#ff9a8a"),
      line([30, 17, 35, 19, 39, 16], 2.4),
    ],
  })
  // Half asleep still
  cut(limb([25, 8, 35, 9], [3, 3]), {
    colors: ["#2a1840"],
    light: 0.4,
    lead: 0,
  })
  cut([16, -4, 24, -32, 47, -42, 46, -2], {
    colors: ["#8a9cf0", "#a8b8ff"],
    strokes: [
      [26, -11],
      [38, -9],
      [33, -24],
      [42, -30],
    ].map(([x, y]) => spot(ring(x, y, 2.4), "#ffe27a")),
    light: 1.1,
    cut: (_, y) => (y < -20 ? 1 : 0),
  })
  cut(ellipse(45, -40, 5, 5, 10), { colors: ["#fffbe8"], light: 1.4, lead: 3 })
})
