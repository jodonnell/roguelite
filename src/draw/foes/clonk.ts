import { INK } from "../look"
import type { FoeLook } from "./look"

export const clonk: FoeLook = (g, paint, { mood }) => {
  const ink = { color: paint(INK), width: 5, join: "round" } as const
  const isAngry = mood === "windup" || mood === "strike"
  // The ring that its chain goes through.
  g.circle(0, -96, 13).stroke({ color: paint(INK), width: 14 })
  g.circle(0, -96, 13).stroke({ color: paint("#d9ab59"), width: 6 })
  // A lead weight, wide below, with a worn point.
  g.moveTo(-26, -88)
    .lineTo(26, -88)
    .lineTo(44, -26)
    .lineTo(24, -2)
    .lineTo(-24, -2)
    .lineTo(-44, -26)
    .closePath()
    .fill(paint("#6b7487"))
    .stroke({ ...ink, width: 6 })
  g.poly([-22, -82, -8, -82, -22, -28, -36, -28]).fill(paint("#97a2b5"))
  g.poly([-44, -26, 44, -26, 38, -17, -38, -17])
    .fill(paint("#d9ab59"))
    .stroke({ ...ink, width: 3 })
  // Two brows that meet, and a mouth full of clenched teeth.
  if (mood === "rest") {
    for (const x of [-12, 16]) {
      g.moveTo(x - 7, -62)
        .lineTo(x + 7, -52)
        .moveTo(x + 7, -62)
        .lineTo(x - 7, -52)
        .stroke({ color: paint(INK), width: 5, cap: "round" })
    }
    g.ellipse(2, -38, 9, 5).fill(paint(INK))
    return
  }
  for (const x of [-12, 16]) {
    g.circle(x, -56, 10)
      .fill(paint(isAngry ? "#ff5a3c" : "#fff4d0"))
      .stroke({ ...ink, width: 3 })
    // It looks down, where the hero is.
    g.circle(x + 1, -52, 5).fill(paint(INK))
  }
  g.moveTo(-26, -72)
    .lineTo(2, isAngry ? -58 : -66)
    .lineTo(30, -72)
    .stroke({ color: paint(INK), width: 7, cap: "round", join: "round" })
  g.roundRect(-14, -42, 32, 12, 3)
    .fill(paint("#ffffff"))
    .stroke({ ...ink, width: 3 })
  for (const x of [-4, 7]) {
    g.moveTo(x, -42)
      .lineTo(x, -30)
      .stroke({ color: paint(INK), width: 3 })
  }
}
