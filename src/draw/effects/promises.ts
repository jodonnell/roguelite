import type { Shows } from "./show"

const GOLD = ["#ffd45a", "#fff3b0", "#f0a030"]
const WARM = ["#ffe9a8", "#ff9a9a", "#8fe6da"]

/** That somebody has kept its word. What is read of it is in `draw/promises/`. */
export const promises: Pick<Shows, "vow"> = {
  vow({ what, x, y }, { burst, ring, glow, shakeBy }) {
    const at = { x, y: y - 40 }
    ring(at, what === "kept" ? 300 : 160, GOLD, 34)
    if (what !== "kept") return
    burst(at, { count: 34, colors: WARM, speed: 13, size: 19, vy: -6 })
    glow(at, 340, "#ffd98a", 50)
    shakeBy(4)
  },
}
