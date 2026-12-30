import { INK } from "../look"
import type { FoeLook } from "./look"

export const tollcrab: FoeLook = (g, paint, { mood, attack }) => {
  const isWarning = mood === "windup"
  // The toll lifts the bell, and the scuttle holds the claws out ahead.
  const lift = isWarning && attack === "toll" ? 46 : 0
  const claw = isWarning && attack === "peal" ? -150 : -56
  const ahead = attack === "scuttle" && mood !== "idle" ? 150 : 112
  for (const x of [-90, -50, 40, 80]) {
    g.moveTo(x, -40)
      .lineTo(x * 1.25, 0)
      .stroke({ color: paint(INK), width: 16, cap: "round" })
  }
  g.ellipse(0, -46, 104, 36)
    .fill(paint("#c4583c"))
    .stroke({ color: paint(INK), width: 6 })
  g.moveTo(-112, -54 - lift)
    .quadraticCurveTo(-78, -84 - lift, -72, -136 - lift)
    .quadraticCurveTo(0, -226 - lift, 72, -136 - lift)
    .quadraticCurveTo(78, -84 - lift, 112, -54 - lift)
    .closePath()
    .fill(paint("#b98a3c"))
    .stroke({ color: paint(INK), width: 7, join: "round" })
  g.moveTo(-10, -186 - lift)
    .lineTo(8, -150 - lift)
    .lineTo(-12, -122 - lift)
    .lineTo(6, -92 - lift)
    .stroke({ color: paint(INK), width: 5 })
  for (const x of [34, 66]) {
    g.circle(x, -44, 11).fill(paint(isWarning ? "#ff5a3c" : "#fff4d0"))
    g.circle(x + 3, -44, 5).fill(paint(INK))
  }
  for (const side of [-1, 1]) {
    const x = side * ahead
    g.moveTo(side * 84, -44)
      .lineTo(x, claw)
      .stroke({ color: paint(INK), width: 14, cap: "round" })
    g.circle(x, claw, 30)
      .fill(paint("#d96a48"))
      .stroke({ color: paint(INK), width: 6 })
    g.poly([x, claw, x + side * 40, claw - 16, x + side * 40, claw + 12]).fill(
      paint(INK),
    )
  }
}
