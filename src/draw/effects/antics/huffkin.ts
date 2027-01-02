import { SHOT_COLORS } from "../shotColors"
import type { Antics } from "./antic"

export const huffkin: Antics = {
  // The rope, along the whole floor under the hero.
  slaps(at, { dust, shakeBy }) {
    for (const aside of [-420, -140, 140, 420]) {
      dust(
        { x: at.x + aside, y: at.y },
        { count: 3, speed: 5, size: 22, vy: -2 },
      )
    }
    shakeBy(3)
  },
  // Over the head of whoever still skips there.
  tangled(at, { say }) {
    say("Oh dear.", { x: at.x, y: at.y - 330 }, { color: "#e8b0f0" })
  },
  pings(at, { ring, burst }) {
    ring(at, 26, SHOT_COLORS.quaver, 8)
    burst(at, { count: 2, colors: SHOT_COLORS.quaver, vy: -5, size: 12 })
  },
  // Belly against tin.
  bumps(at, { ring, burst, dust, shakeBy }) {
    ring(at, 130, ["#ffe08a", "#ffffff"])
    burst(at, {
      count: 9,
      colors: ["#ffe08a", "#e0a0ff", "#ffffff"],
      vy: -6,
      speed: 9,
      size: 22,
    })
    dust(at, { count: 5, speed: 7, size: 24, vy: -3 })
    shakeBy(7)
  },
}
