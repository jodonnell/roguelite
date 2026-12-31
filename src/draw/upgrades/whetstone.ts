import { bricks, strips } from "@/src/draw/glass/cuts"
import type { Emblem } from "./emblem"

/** A blade, drawn over a stone that lies in the river. */
export const whetstone: Emblem = {
  feather: ["#3a78d4", "#4a8ae0", "#2f66bc"],
  draw(cut) {
    cut([-46, 10, -26, -6, 8, -10, 40, 0, 47, 18, 30, 32, -20, 34, -42, 26], {
      colors: ["#8a86a8", "#9a98b8", "#77749a"],
      light: 0.9,
      cut: bricks(34, 20, 2),
      isSoft: true,
    })
    const wave = [-50, 30, -34, 24, -17, 31, 0, 24, 17, 31, 34, 24, 50, 30]
    cut([...wave, 40, 46, -40, 46], {
      colors: ["#4ad0e0", "#7ae4ec", "#34b4d4"],
      light: 1,
      cut: strips(0.5, 22),
      isSoft: true,
    })
    cut([-24, 18, -32, 8, 28, -42, 46, -47, 40, -29], {
      colors: ["#f0f8ff", "#d4e8fa"],
      light: 1.1,
      cut: (x, y) => (x + y * 1.18 > -5 ? 0 : 1),
      inner: 2.4,
    })
    cut([-36, 1, -28, -6, -14, 14, -21, 20], { colors: ["#ffc23e"], light: 1 })
    cut([-46, 24, -36, 11, -25, 22, -36, 34], {
      colors: ["#a5533a"],
      light: 0.9,
    })
  },
}
