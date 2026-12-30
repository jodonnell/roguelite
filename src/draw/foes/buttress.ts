import { INK } from "../look"
import type { FoeLook } from "./look"

/** How far down and ahead it holds its head, in each mood. */
const HEAD = {
  idle: { x: 0, y: 0 },
  windup: { x: -14, y: 16 },
  strike: { x: 16, y: 14 },
  rest: { x: 2, y: 22 },
}

export const buttress: FoeLook = (g, paint, { mood }) => {
  const { x, y } = HEAD[mood]
  const isDazed = mood === "rest"
  const ink = { color: paint(INK), width: 5, join: "round" } as const
  for (const leg of [-42, -20, 10, 28]) {
    g.roundRect(leg, -22, 15, 22, 4)
      .fill(paint("#8c6a2f"))
      .stroke({ ...ink, width: 4 })
  }
  // The upright slab that once held books, and the body cast on to it.
  g.roundRect(-54, -104, 24, 92, 5).fill(paint("#6f7f8f")).stroke(ink)
  g.roundRect(-34, -70, 66, 54, 16).fill(paint("#c2954a")).stroke(ink)
  g.roundRect(-26, -62, 44, 9, 4).fill(paint("#e9c987"))
  // Its horns curl back over a brow as flat as a shield.
  g.moveTo(24 + x, -84 + y)
    .quadraticCurveTo(-14 + x, -126 + y, -22 + x, -82 + y)
    .quadraticCurveTo(-16 + x, -66 + y, -6 + x, -80 + y)
    .stroke({ color: paint(INK), width: 19, cap: "round", join: "round" })
    .moveTo(24 + x, -84 + y)
    .quadraticCurveTo(-14 + x, -126 + y, -22 + x, -82 + y)
    .quadraticCurveTo(-16 + x, -66 + y, -6 + x, -80 + y)
    .stroke({ color: paint("#f1e2c2"), width: 10, cap: "round", join: "round" })
  g.poly([12 + x, -88 + y, 46 + x, -84 + y, 44 + x, -34 + y, 22 + x, -30 + y])
    .fill(paint("#d9ab59"))
    .stroke(ink)
  g.roundRect(38 + x, -98 + y, 20, 76, 7)
    .fill(paint(isDazed ? "#a98a55" : "#ffe08a"))
    .stroke(ink)
  for (const rivet of [-84, -60, -36]) {
    g.circle(48 + x, rivet + y, 4).fill(paint("#8c6a2f"))
  }
  g.moveTo(22 + x, -32 + y)
    .lineTo(18 + x, -12 + y)
    .lineTo(32 + x, -30 + y)
    .fill(paint("#f1e2c2"))
    .stroke({ ...ink, width: 3 })
  if (isDazed) {
    // Its eye is a cross, and its brow no longer shines.
    g.moveTo(20 + x, -72 + y)
      .lineTo(32 + x, -60 + y)
      .moveTo(32 + x, -72 + y)
      .lineTo(20 + x, -60 + y)
      .stroke({ color: paint(INK), width: 5, cap: "round" })
    return
  }
  const isAngry = mood !== "idle"
  g.circle(27 + x, -66 + y, 8).fill(paint(isAngry ? "#ff5a3c" : "#fff4d0"))
  g.roundRect(28 + x, -70 + y, 5, 9, 2).fill(paint(INK))
}
