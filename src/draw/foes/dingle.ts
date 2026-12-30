import { INK } from "../look"
import type { FoeLook } from "./look"

/** How far it is tipped to one side, in each mood. */
const TIP = { idle: 0, windup: -22, strike: 22, rest: 6 }

export const dingle: FoeLook = (g, paint, { mood }) => {
  const tip = TIP[mood]
  const ink = { color: paint(INK), width: 5, join: "round" } as const
  const isRinging = mood === "windup" || mood === "strike"
  // The clapper hangs out like a tongue.
  g.circle(-tip * 0.7, -4, 10)
    .fill(paint("#ff8a70"))
    .stroke({ ...ink, width: 4 })
  g.moveTo(-14 + tip, -66)
    .quadraticCurveTo(-26 + tip / 2, -34, -38, -12)
    .lineTo(38, -12)
    .quadraticCurveTo(26 + tip / 2, -34, 14 + tip, -66)
    .closePath()
    .fill(paint(isRinging ? "#aef0e4" : "#7fd0c8"))
    .stroke(ink)
  g.roundRect(-42, -19, 84, 11, 5)
    .fill(paint("#d9fff6"))
    .stroke({ ...ink, width: 4 })
  // A nightcap, as it lives up where the night is.
  g.moveTo(-20 + tip, -62)
    .quadraticCurveTo(-8 + tip, -104, -44 + tip * 1.6, -92)
    .quadraticCurveTo(6 + tip, -122, 21 + tip, -62)
    .closePath()
    .fill(paint("#6a5aa8"))
    .stroke(ink)
  g.roundRect(-24 + tip, -68, 48, 11, 5)
    .fill(paint("#f5ecd2"))
    .stroke({ ...ink, width: 4 })
  g.circle(-46 + tip * 1.6, -90, 8)
    .fill(paint("#ffd24d"))
    .stroke({ ...ink, width: 4 })
  const face = tip / 2.5
  for (const x of [-4, 16]) {
    if (mood === "windup") {
      // Its eyes are squeezed shut as it draws breath.
      g.moveTo(x - 6 + face, -44)
        .lineTo(x + 6 + face, -40)
        .stroke({ color: paint(INK), width: 5, cap: "round" })
    } else g.ellipse(x + face, -42, 5, 8).fill(paint(INK))
  }
  g.ellipse(6 + face, -27, isRinging ? 9 : 4, mood === "strike" ? 7 : 3).fill(
    paint(INK),
  )
  if (!isRinging) return
  for (const side of [-1, 1]) {
    for (const far of [0, 14]) {
      g.moveTo(side * (50 + far), -62 - far / 2)
        .quadraticCurveTo(
          side * (62 + far * 1.4),
          -38,
          side * (50 + far),
          -14 + far / 2,
        )
        .stroke({ color: paint("#ffe08a"), width: 6, cap: "round" })
    }
  }
}
