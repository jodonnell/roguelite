import { TICKLE_STEPS } from "@/src/sim/quirks/mightySneeze"
import type { QuirkLook } from "./look"

const DUST = ["#ffe9a8", "#fff8e4", "#d9c27a"]
const GUST = ["#ffffff", "#cfe6ff", "#a9d8ff"]
const SAYS = ["aah…", "aaah…"]

export const mightySneeze: QuirkLook = ({ shout, burst, ring, glow }) => ({
  step({ odd, hero, events, freeze }, time) {
    const nose = { x: hero.x + hero.facing * 34, y: hero.y - 86 }
    for (const event of events) {
      if (event.type === "tickle") {
        const size = 34 + event.level * 12
        shout(
          SAYS[event.level],
          { x: hero.x + hero.facing * 30, y: hero.y - 178 },
          { size, rises: 2.4 },
        )
      }
      if (event.type !== "sneeze") continue
      const { direction } = event
      shout(
        "TCHOO!",
        { x: hero.x + direction * 200, y: hero.y - 118 },
        { size: 62, color: "#e4f2ff", rises: 3 },
      )
      ring(nose, 210, GUST)
      glow(nose, 200, "#cfe6ff")
      for (const vy of [-7, -2, 2]) {
        burst(nose, {
          count: 13,
          colors: GUST,
          vx: direction * (24 - Math.abs(vy)),
          vy,
          speed: 6,
          size: 30,
          gravity: 0,
          life: 30,
        })
      }
    }
    // Dust goes up its nose, and more and more of it.
    const left = odd.sneezeIn ?? Infinity
    if (freeze > 0 || left > TICKLE_STEPS[0]) return
    const every = left > TICKLE_STEPS[1] ? 7 : 4
    if (Math.floor(time) % every !== 0) return
    const turn = time * 0.7
    const from = {
      x: nose.x + Math.cos(turn) * 70 + hero.facing * 40,
      y: nose.y + Math.sin(turn) * 46,
    }
    burst(from, {
      count: 1,
      colors: DUST,
      vx: (nose.x - from.x) / 14,
      vy: (nose.y - from.y) / 14,
      speed: 0.6,
      size: 16,
      gravity: 0,
      life: 15,
    })
  },
})
