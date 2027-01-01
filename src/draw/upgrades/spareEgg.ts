import { ring, spot } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** An egg that has cracked, and somebody in it who looks out. */
export const spareEgg = emblem((cut) => {
  const shell = { colors: ["#fff2d8", "#ffe4bc", "#f4d4a4"], light: 1 }
  cut([-27, 6, -31, -12, -17, -36, 0, -46, 17, -36, 31, -12, 27, 6], {
    ...shell,
    cut: fan(0, 10, 6),
    strokes: [
      [-12, -26],
      [2, -34],
      [14, -24],
      [-20, -16],
    ].map(([x, y]) => spot(ring(x, y, 2.6, 2), "#c88a5a")),
    isSoft: true,
  })
  cut([-30, -14, 30, -14, 32, 12, -32, 12], {
    colors: ["#2a2350"],
    light: 0.4,
    lead: 3,
  })
  for (const x of [-11, 11]) {
    cut(ellipse(x, -2, 8, 9, 14), {
      colors: ["#fffbe8"],
      light: 1.3,
      lead: 3,
    })
    cut(ellipse(x + 2, -1, 3, 4, 8), {
      colors: ["#1a1030"],
      light: 0.3,
      lead: 1,
    })
  }
  cut(
    [
      -35, 6, -24, 14, -15, 3, -5, 15, 5, 4, 15, 15, 24, 4, 35, 8, 32, 28, 18,
      44, -18, 44, -32, 28,
    ],
    {
      ...shell,
      cut: fan(0, 0, 9),
      strokes: [
        [-22, 24],
        [-9, 34],
        [8, 25],
        [21, 31],
      ].map(([x, y]) => spot(ring(x, y, 2.6, 2), "#c88a5a")),
    },
  )
  cut(limb([-42, 44, -20, 49, 20, 49, 42, 44], [3, 5, 5, 3]), {
    colors: ["#c98a4a"],
    light: 0.95,
    lead: 4,
  })
})
