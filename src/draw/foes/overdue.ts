import { INK } from "../look"
import type { FoeLook } from "./look"

/** Where its hand is, from its shoulder at 14, -52. */
const HAND = {
  idle: { x: 34, y: -30 },
  windup: { x: -34, y: -86 },
  strike: { x: 66, y: -48 },
  rest: { x: 40, y: -14 },
}

export const overdue: FoeLook = (g, paint, { mood, attack }) => {
  const isLaden = attack === "laden"
  const isAngry = mood === "windup" || mood === "strike"
  const ink = { color: paint(INK), width: 5, join: "round" } as const
  if (isLaden) {
    // The sack that it carries off, over its shoulder.
    g.moveTo(-26, -76)
      .quadraticCurveTo(-78, -66, -64, -26)
      .quadraticCurveTo(-40, -8, -18, -34)
      .closePath()
      .fill(paint("#c98f5e"))
      .stroke(ink)
    g.circle(-46, -42, 11)
      .fill(paint("#ffd24d"))
      .stroke({ ...ink, width: 4 })
  }
  // A long gown that ends in nothing.
  g.moveTo(-18, -64)
    .quadraticCurveTo(-36, -30, -48, -2)
    .lineTo(-26, -13)
    .lineTo(-14, 2)
    .lineTo(0, -13)
    .lineTo(13, 0)
    .lineTo(22, -14)
    .quadraticCurveTo(30, -34, 22, -62)
    .closePath()
    .fill(paint("#8f86c9"))
    .stroke(ink)
  // A stiff collar, a long face, and a bun with a pencil through it.
  g.circle(-20, -108, 13).fill(paint("#5a5288")).stroke(ink)
  g.moveTo(-38, -120)
    .lineTo(-4, -98)
    .stroke({ color: paint(INK), width: 10, cap: "round" })
    .moveTo(-38, -120)
    .lineTo(-4, -98)
    .stroke({ color: paint("#ffb84d"), width: 5, cap: "round" })
  g.ellipse(3, -86, 27, 29).fill(paint("#dcd9f7")).stroke(ink)
  g.moveTo(-24, -92)
    .quadraticCurveTo(-14, -122, 18, -110)
    .quadraticCurveTo(-4, -104, -24, -84)
    .closePath()
    .fill(paint("#5a5288"))
    .stroke({ ...ink, width: 4 })
  g.poly([-22, -66, 4, -54, 28, -66, 20, -48, -14, -48])
    .fill(paint("#fff8e4"))
    .stroke({ ...ink, width: 4 })
  // Half-moon glasses, over which it looks.
  for (const x of [4, 24]) {
    g.circle(x, -86, 10)
      .fill(paint(isAngry ? "#ffb03c" : "#fffbe0"))
      .stroke({ ...ink, width: 4 })
    g.circle(x + 2, isLaden ? -88 : -84, 3.5).fill(paint(INK))
  }
  if (isLaden) {
    g.moveTo(6, -70)
      .quadraticCurveTo(16, -60, 24, -72)
      .stroke({ color: paint(INK), width: 4, cap: "round" })
  } else g.ellipse(15, -68, isAngry ? 8 : 5, isAngry ? 6 : 2).fill(paint(INK))
  if (isLaden) return
  const { x, y } = HAND[mood]
  g.moveTo(8, -46)
    .lineTo(x, y)
    .stroke({ color: paint(INK), width: 20, cap: "round" })
    .moveTo(8, -46)
    .lineTo(x, y)
    .stroke({ color: paint("#a69ddb"), width: 11, cap: "round" })
  // The bill, longer than anybody likes.
  g.poly([
    x - 6,
    y - 22,
    x + 24,
    y - 18,
    x + 18,
    y + 30,
    x + 8,
    y + 24,
    x - 2,
    y + 30,
    x - 10,
    y + 22,
  ])
    .fill(paint("#fff8e4"))
    .stroke({ ...ink, width: 4 })
  for (const line of [-10, 0, 10]) {
    g.moveTo(x, y + line)
      .lineTo(x + 14, y + line + 1)
      .stroke({ color: paint("#d0473a"), width: 3 })
  }
}
