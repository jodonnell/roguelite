import type { Quirk } from "./quirk"

/** The drawing writes what it says that each blow has done. */
export const exaggerates: Quirk = {
  name: "Exaggerates",
  blurb:
    "40% more gold, 10% less health. Hits push harder. Don't believe the numbers it shouts.",
  change(stats) {
    stats.push *= 1.35
    stats.goldShare *= 1.4
    stats.health = Math.round(stats.health * 0.9)
  },
}
