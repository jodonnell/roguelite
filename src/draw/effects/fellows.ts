import type { Shows } from "./show"

const GOLD = ["#ffd45a", "#fff3b0", "#f0a030"]
const PALE = ["#fff8e4", "#bff0ff"]

/** What the family does, where that is tried out: see `draw/fellows/`. */
export const fellows: Pick<Shows, "fellows"> = {
  fellows({ what, x, y }, { ring, burst, dust, shakeBy, glow }) {
    const at = { x, y }
    switch (what) {
      case "climbs":
        ring(at, 90, GOLD, 16)
        burst(at, { count: 7, colors: GOLD, speed: 6, size: 12 })
        return
      case "thrown":
        burst(at, { count: 6, colors: PALE, speed: 7, size: 12 })
        return
      case "lands":
        ring({ x, y: y + 110 }, 250, GOLD, 24)
        glow({ x, y: y + 60 }, 260, "#ffd45a", 30)
        dust({ x, y: y + 126 }, { count: 16, speed: 9, size: 26 })
        shakeBy(9)
        return
      case "home":
        burst(at, { count: 18, colors: GOLD, speed: 10, size: 16, vy: -4 })
    }
  },
}
