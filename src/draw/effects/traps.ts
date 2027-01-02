import { trapLooks } from "../traps/index"
import { GOLD, PAPER } from "./look"
import type { Shows } from "./show"

/** What the traps of a room do. Their warnings are drawn with them. */
export const traps = {
  trap(event, { burst, ring, glow, shakeBy }) {
    const { splinters } = trapLooks[event.trap]
    const { act } = event
    if (act === "blow") {
      ring(event, 70, PAPER)
      burst(event, { count: 8, colors: splinters, speed: 8, size: 20 })
      shakeBy(6)
    } else if (act === "right" || act === "prize") {
      ring(event, 130, GOLD)
      glow(event, 200, GOLD[0])
    } else if (act === "solved") {
      for (const reach of [160, 330, 560]) ring(event, reach, GOLD, 24)
      glow(event, 520, GOLD[0], 30)
      shakeBy(8)
    } else if (act === "woke") {
      glow(event, 240, "#ffe9b0")
      shakeBy(16)
    } else if (act === "lands") {
      ring(event, 210, PAPER)
      burst(event, { count: 14, colors: splinters, speed: 12, size: 26 })
      shakeBy(16)
    } else if (act === "lost") {
      burst(event, { count: 10, colors: splinters, speed: 9, size: 22 })
      shakeBy(7)
    } else if (act === "tick" && event.trap === "blot") {
      shakeBy(3)
    } else if (act === "tick") {
      ring(event, 90, GOLD)
    } else if (act === "strike") {
      burst(event, { count: 9, colors: splinters, speed: 9, size: 22 })
      shakeBy(9)
    }
  },
} satisfies Partial<Shows>
