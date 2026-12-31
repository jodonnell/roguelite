import type { Quirk } from "./quirk"

/** The drawing writes what it says that each blow has done. */
export const exaggerates: Quirk = {
  name: "Exaggerates",
  blurb: "40% more gold, 10% less health. Every hit was at least a thousand.",
  change(stats) {
    stats.push *= 1.35
    stats.goldShare *= 1.4
    stats.health = Math.round(stats.health * 0.9)
  },
}
