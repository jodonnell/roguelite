import { INK } from "../look"
import type { FoeLook } from "./look"

/** How far its two halves are folded up, in each mood. */
const FOLD = { idle: 20, windup: 34, strike: 4, rest: 12 }

export const leaflet: FoeLook = (g, paint, { mood }) => {
  const fold = FOLD[mood]
  const ink = { color: paint(INK), width: 4, join: "round" } as const
  for (const side of [-1, 1]) {
    const tip = side * (32 - fold / 3)
    g.poly([0, -8, tip, -10 - fold, tip, -36 - fold, 0, -34])
      .fill(paint(side < 0 ? "#efdcb0" : "#fff8e4"))
      .stroke(ink)
    for (const line of [0, 8]) {
      g.moveTo(side * 6, -16 - line)
        .lineTo(tip - side * 6, -17 - fold - line)
        .stroke({ color: paint("#c98f5e"), width: 3 })
    }
  }
  for (const x of [-9, 5]) g.rect(x, -9, 5, 9).fill(paint(INK))
  const isAngry = mood === "windup" || mood === "strike"
  for (const x of [5, 17]) {
    g.circle(x, -28, 6)
      .fill(paint(isAngry ? "#ffb03c" : "#ffffff"))
      .stroke({ ...ink, width: 3 })
    g.circle(x + 2, -28, 2.5).fill(paint(INK))
  }
}
