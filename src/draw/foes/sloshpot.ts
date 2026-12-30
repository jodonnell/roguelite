import { INK } from "../look"
import type { FoeLook } from "./look"

export const sloshpot: FoeLook = (g, paint, { mood }) => {
  const isFull = mood === "windup"
  for (const x of [-22, 8]) g.roundRect(x, -12, 16, 12, 4).fill(paint(INK))
  g.moveTo(-26, -68)
    .quadraticCurveTo(-52, -40, -30, -10)
    .lineTo(30, -10)
    .quadraticCurveTo(52, -40, 26, -68)
    .closePath()
    .fill(paint("#5d8fb0"))
    .stroke({ color: paint(INK), width: 5, join: "round" })
  g.roundRect(-30, -80, 60, 14, 5)
    .fill(paint("#3f6680"))
    .stroke({ color: paint(INK), width: 4 })
  for (const x of [4, 22]) g.circle(x, -42, 6).fill(paint("#ffffff"))
  for (const x of [6, 24]) g.circle(x, -42, 3).fill(paint(INK))
  // Ink swells over its rim before it throws.
  if (isFull) g.ellipse(0, -92, 26, 20).fill(paint("#5a3fc0"))
  // Its quill.
  g.moveTo(-18, -78)
    .quadraticCurveTo(-40, -112, -30, -134)
    .stroke({ color: paint("#f3efe2"), width: 9, cap: "round" })
}
