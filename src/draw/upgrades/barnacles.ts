import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Three of them on a plank, with their mouths open. */
export const barnacles = emblem((cut) => {
  cut([-48, 24, 48, 18, 48, 40, -48, 46], {
    colors: ["#a8683e", "#c07c4a"],
    light: 0.95,
    cut: (x) => (x < 0 ? 0 : 1),
  })
  for (const [x, y, size] of [
    [-28, 14, 17],
    [27, 12, 16],
    [0, 0, 24],
  ]) {
    cut(
      [
        x - size,
        y + size,
        x - size * 0.6,
        y - size,
        x + size * 0.6,
        y - size,
        x + size,
        y + size,
      ],
      {
        colors: ["#d8f0e8", "#a8d8d0", "#f0fffa"],
        light: 1.05,
        cut: (px) => Math.floor((px - x + 60) / (size * 0.45)),
      },
    )
    cut(ellipse(x, y - size, size * 0.62, size * 0.42, 14), {
      colors: ["#5a2a70"],
      light: 0.6,
      lead: 3,
    })
    for (const side of [-1, 1]) {
      cut(
        [
          x + side * size * 0.42,
          y - size * 1.12,
          x + side * size * 0.1,
          y - size * 1.05,
          x + side * size * 0.26,
          y - size * 0.7,
        ],
        {
          colors: ["#fffbe8"],
          light: 1.4,
          lead: 1.5,
        },
      )
    }
  }
})
