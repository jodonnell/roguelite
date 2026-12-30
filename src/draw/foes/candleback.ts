import { INK } from "../look"
import type { FoeLook } from "./look"

export const candleback: FoeLook = (g, paint, { mood }) => {
  const isAngry = mood === "windup" || mood === "strike"
  for (const x of [-34, -8, 18]) {
    g.roundRect(x, -14, 12, 14, 4).fill(paint(INK))
  }
  g.moveTo(-50, -12)
    .quadraticCurveTo(-44, -60, 0, -60)
    .quadraticCurveTo(40, -58, 46, -12)
    .closePath()
    .fill(paint("#6d7f3a"))
    .stroke({ color: paint(INK), width: 5, join: "round" })
  g.moveTo(-4, -58)
    .lineTo(-8, -14)
    .stroke({ color: paint(INK), width: 3 })
  g.circle(44, -26, 17)
    .fill(paint("#4d5a2a"))
    .stroke({ color: paint(INK), width: 5 })
  g.circle(50, -28, 5).fill(paint(isAngry ? "#ff5a3c" : "#fff4d0"))
  // Its candle flares up before it charges.
  g.roundRect(-20, -92, 20, 36, 4)
    .fill(paint("#f5ecd2"))
    .stroke({ color: paint(INK), width: 4 })
  const flame = isAngry ? 1.9 : 1
  g.ellipse(-10, -96 - 13 * flame, 8 * flame, 14 * flame).fill(
    paint(isAngry ? "#ff7a2e" : "#ffc04a"),
  )
}
