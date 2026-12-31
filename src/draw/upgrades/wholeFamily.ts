import { box, ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Three frames on a wall, and all three look at whoever did it. */
export const wholeFamily = emblem((cut) => {
  const frames = [
    [-31, 8, 16, 24, "#8ac8f0"],
    [31, 8, 16, 24, "#f0a8d0"],
    [0, -10, 22, 34, "#a8e08a"],
  ] as const
  for (const [x, y, wide, high, color] of frames) {
    cut(box(x - wide, y - high, wide * 2, high * 2), {
      colors: ["#ffc23e", "#ffd86a"],
      light: 1.05,
      cut: (px, py) =>
        Math.abs(px - x) / wide > Math.abs(py - y) / high ? 0 : 1,
    })
    cut(ellipse(x, y, wide - 5, high - 6, 18), {
      colors: ["#34306a"],
      light: 0.6,
      lead: 3,
    })
    cut(
      [
        x - wide * 0.6,
        y + high * 0.6,
        x,
        y - high * 0.6,
        x + wide * 0.6,
        y + high * 0.6,
      ],
      {
        colors: [color],
        light: 1,
        isSoft: true,
        lead: 3,
      },
    )
    for (const side of [-1, 1]) {
      cut(ellipse(x + side * wide * 0.22, y, 3, 4, 8), {
        colors: ["#fff6b8"],
        light: 1.55,
        lead: 1.5,
      })
    }
  }
  cut(box(-34, 38, 68, 9), { colors: ["#b8783e"], light: 0.95 })
})
