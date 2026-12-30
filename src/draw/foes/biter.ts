import { INK } from "../look"
import type { FoeLook } from "./look"

/** How far its covers are open, in each mood. */
const OPEN = { idle: 14, windup: 40, strike: 22, rest: 6 }

export const biter: FoeLook = (g, paint, { mood }) => {
  const open = OPEN[mood]
  for (const side of [-1, 1]) {
    const tip = -26 + side * open
    g.poly([
      -38,
      -26 + side * 6,
      40,
      tip + side * 2,
      40,
      tip + side * 14,
      -38,
      -26 + side * 18,
    ])
      .fill(paint("#9a3f3a"))
      .stroke({ color: paint(INK), width: 5, join: "round" })
    // The pages have teeth.
    for (let x = -14; x < 36; x += 12) {
      const y = -26 + side * (6 + ((open - 4) * (x + 38)) / 78)
      g.poly([x, y, x + 12, y, x + 6, y - side * 11]).fill(paint("#fff8e4"))
    }
  }
  g.circle(-26, -36, 8).fill(paint("#ffe27a"))
  g.circle(-24, -36, 4).fill(paint(INK))
}
