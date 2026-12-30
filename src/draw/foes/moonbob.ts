import { INK } from "../look"
import type { FoeLook } from "./look"

/** The middle of the bob, over its foot. */
const MIDDLE = -56

export const moonbob: FoeLook = (g, paint, { mood }) => {
  const ink = { color: paint(INK), width: 5, join: "round" } as const
  const line = { color: paint(INK), width: 5, cap: "round" } as const
  const isAwake = mood === "windup" || mood === "strike"
  // A round of brass, half of it night, and a moon's face in the other half.
  g.circle(0, MIDDLE, 55)
    .fill(paint("#d9983f"))
    .stroke({ ...ink, width: 6 })
  g.circle(0, MIDDLE, 45)
    .fill(paint("#3f4a86"))
    .stroke({ ...ink, width: 4 })
  for (const [x, y, size] of [
    [-31, -14, 4],
    [-24, 14, 3],
    [-35, 2, 2.5],
  ]) {
    g.star(x, MIDDLE + y, 4, size * 2, size * 0.8).fill(paint("#fff3b0"))
  }
  g.moveTo(-8, MIDDLE - 43)
    .quadraticCurveTo(44, MIDDLE - 44, 44, MIDDLE)
    .quadraticCurveTo(44, MIDDLE + 44, -8, MIDDLE + 43)
    .quadraticCurveTo(-22, MIDDLE + 26, -12, MIDDLE + 12)
    .quadraticCurveTo(-30, MIDDLE + 6, -14, MIDDLE - 8)
    .quadraticCurveTo(-22, MIDDLE - 26, -8, MIDDLE - 43)
    .closePath()
    .fill(paint(mood === "rest" ? "#e6d9b0" : "#ffe9a8"))
    .stroke({ ...ink, width: 4 })
  g.circle(24, MIDDLE + 14, 8).fill(paint("#f6b98a"))
  // The little weight below, that the clockmaker turned to set the time.
  g.roundRect(-9, -8, 18, 12, 4)
    .fill(paint("#d9983f"))
    .stroke({ ...ink, width: 4 })

  for (const x of [2, 26]) {
    const y = MIDDLE - 10
    if (isAwake) {
      g.circle(x, y, 9)
        .fill(paint("#ffffff"))
        .stroke({ ...ink, width: 4 })
      g.circle(x + 2, y + 1, 4).fill(paint(INK))
    } else if (mood === "rest") {
      // Its eyes go round.
      g.arc(x, y, 8, 0, Math.PI * 1.6).stroke({ ...line, width: 4 })
      g.circle(x, y, 2.5).fill(paint(INK))
    } else {
      g.moveTo(x - 8, y)
        .quadraticCurveTo(x, y + 9, x + 8, y)
        .stroke(line)
    }
  }
  if (isAwake) g.ellipse(12, MIDDLE + 18, 8, 11).fill(paint(INK))
  else if (mood === "rest") {
    g.moveTo(2, MIDDLE + 18)
      .quadraticCurveTo(7, MIDDLE + 11, 12, MIDDLE + 18)
      .quadraticCurveTo(17, MIDDLE + 25, 22, MIDDLE + 18)
      .stroke(line)
  } else g.ellipse(12, MIDDLE + 16, 5, 4).fill(paint(INK))
}
