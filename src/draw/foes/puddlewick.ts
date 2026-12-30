import { INK } from "../look"
import type { FoeLook } from "./look"

/** How far its top leans ahead, how low it sinks, and how big its flame is. */
const POSE = {
  idle: { lean: 0, sink: 0, flame: 1 },
  windup: { lean: -20, sink: -10, flame: 1.7 },
  strike: { lean: 34, sink: 14, flame: 1.3 },
  rest: { lean: 8, sink: 20, flame: 0.55 },
}

export const puddlewick: FoeLook = (g, paint, { mood }) => {
  const { lean, sink, flame } = POSE[mood]
  const ink = { color: paint(INK), width: 5, join: "round" } as const
  const top = -100 + sink
  for (const x of [-24, 8]) g.roundRect(x, -12, 18, 12, 5).fill(paint(INK))
  // A skirt of wax that has run down it, and a body that sags.
  g.moveTo(-24 + lean, top)
    .quadraticCurveTo(-34 + lean / 3, -58, -46, -14)
    .quadraticCurveTo(-34, 0, -22, -12)
    .quadraticCurveTo(-10, 2, 4, -12)
    .quadraticCurveTo(18, 2, 28, -12)
    .quadraticCurveTo(40, -2, 46, -16)
    .quadraticCurveTo(34 + lean / 3, -58, 26 + lean, top)
    .closePath()
    .fill(paint("#e98fa0"))
    .stroke(ink)
  // The pool in its head, that it is about to spill.
  g.ellipse(1 + lean, top, 27, 10)
    .fill(paint(mood === "rest" ? "#c96f84" : "#ffd98a"))
    .stroke(ink)
  g.moveTo(-14 + lean, top + 6)
    .quadraticCurveTo(-20 + lean / 2, top + 26, -15 + lean / 2, top + 34)
    .stroke({ color: paint("#ffc7d0"), width: 9, cap: "round" })
  g.moveTo(1 + lean, top)
    .lineTo(3 + lean, top - 16)
    .stroke({ color: paint(INK), width: 5, cap: "round" })
  const tip = top - 12
  g.moveTo(3 + lean, tip - 40 * flame)
    .quadraticCurveTo(24 * flame + lean, tip - 10 * flame, 3 + lean, tip)
    .quadraticCurveTo(
      -18 * flame + lean,
      tip - 10 * flame,
      3 + lean,
      tip - 40 * flame,
    )
    .fill(paint(mood === "windup" ? "#ff6a2e" : "#ffb03c"))
    .stroke({ ...ink, width: 4 })
  g.ellipse(3 + lean, tip - 9 * flame, 5 * flame, 8 * flame).fill(
    paint("#fff3b0"),
  )
  const face = lean * 0.55
  const isAngry = mood === "windup" || mood === "strike"
  for (const x of [6, 26]) {
    g.ellipse(x + face, -62 + sink / 2, 7, mood === "rest" ? 2 : 10).fill(
      paint(INK),
    )
    if (isAngry) {
      g.circle(x + 1 + face, -62 + sink / 2, 4).fill(paint("#ff6a2e"))
    }
  }
  g.ellipse(17 + face, -40 + sink / 2, 6, isAngry ? 9 : 3).fill(paint(INK))
}
