import type { FolkName } from "@/src/sim/folk"
import type { Shows } from "./show"

/** The light that each of them throws. None is red. */
const COLORS: Readonly<Record<FolkName, readonly string[]>> = {
  bristow: ["#ffb45e", "#ffe0a0", "#c8783c"],
  eft: ["#4fd8c4", "#c8fff0", "#2a8fa0"],
  ajar: ["#6ea8ff", "#ffe09a", "#3c6ec8"],
  husband: ["#ffd978", "#fff2c8", "#b08a3c"],
  selvage: ["#c69aff", "#ffc4f0", "#7a4fc8"],
  nearly: ["#b07aff", "#ffe38a", "#e8e0f4"],
}
const GIFT = ["#ffe9a0", "#fff7dc", "#ffc84a"]

/** What comes of talking to somebody. The talk itself is in `src/draw/folk/`. */
export const folk = {
  folk({ x, y, folk: name, what, gold, health }, tools) {
    const { burst, ring, glow } = tools
    const at = { x, y }
    const colors = COLORS[name]
    if (what === "keepsake") {
      for (const reach of [120, 220, 340]) ring(at, reach, GIFT)
      glow(at, 420, GIFT[0])
      burst(at, { count: 26, colors: GIFT, vy: -6, speed: 11, size: 24 })
      return
    }
    if (what === "warms") {
      glow(at, 130, GIFT[0])
      burst(at, { count: 4, colors: GIFT, vy: -3, speed: 3, size: 14 })
      return
    }
    if (gold > 0 || health > 0 || what === "deal") {
      ring(at, 150, colors)
      glow(at, 220, colors[0])
      burst(at, { count: 12, colors, vy: -6, speed: 8, size: 22 })
      return
    }
    if (what === "poked" || what === "shuts") {
      burst(at, { count: 4, colors, vy: -4, speed: 5, size: 14 })
    }
  },
} satisfies Partial<Shows>
