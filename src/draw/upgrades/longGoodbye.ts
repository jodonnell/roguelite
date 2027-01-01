import { line } from "@/src/draw/glass/brush"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Somebody small flies off, feet first, and three stand in the way. */
export const longGoodbye = emblem((cut) => {
  for (const [from, to, y, color] of [
    [-48, -8, -30, "#8ac0ff"],
    [-44, -14, -14, "#3f78e0"],
    [-49, -4, 3, "#8ac0ff"],
  ] as const) {
    cut(limb([from, y + 13, (from + to) / 2, y + 4, to, y], [2, 4.4, 5]), {
      colors: [color],
      light: 1.15,
      lead: 3,
      isSoft: true,
    })
  }
  for (const [x, y, turn] of [
    [20, 24, -0.22],
    [42, 22, 0.3],
    [4, 34, -0.75],
  ] as const) {
    const pin = [
      -8, 18, -9, 2, -4, -9, -5, -17, 0, -22, 5, -17, 4, -9, 9, 2, 8, 18,
    ]
    const points = pin.map((_, i) => {
      const [a, b] = i % 2 ? [pin[i - 1], pin[i]] : [pin[i], pin[i + 1]]
      return i % 2
        ? y + a * Math.sin(turn) + b * Math.cos(turn)
        : x + a * Math.cos(turn) - b * Math.sin(turn)
    })
    cut(points, {
      colors: ["#fff6e0", "#ffd45a"],
      light: 1.15,
      isSoft: true,
      lead: 3.4,
      cut: (_, py) => (Math.abs(py - y + 6) < 4 ? 1 : 0),
    })
  }
  cut(ellipse(4, -20, 20, 17, 16), {
    colors: ["#b896ff", "#8a62dc"],
    light: 1.15,
    cut: (x, y) => (x - y > 26 ? 1 : 0),
    strokes: [
      line([2, -8, 10, -6, 17, -12], 2.6, { paint: "#3a2470" }),
      line([-10, -20, -4, -18], 2.4, { paint: "#3a2470" }),
    ],
    isSoft: true,
  })
  for (const y of [-29, -14]) {
    cut(limb([20, y, 33, y - 4, 35, y - 12], [4, 3.6, 4]), {
      colors: ["#ffd45a"],
      light: 1.15,
      lead: 3,
    })
  }
  cut(limb([-6, -24, -1, -21], [2.6, 2]), { colors: ["#1c1440"], lead: 1 })
  cut(limb([-6, -13, -1, -16], [2.6, 2]), { colors: ["#1c1440"], lead: 1 })
})
