import type { Quirk } from "./quirk"

/** The drawing writes what it says that each blow has done. */
export const exaggerates: Quirk = {
  name: "Exaggerates",
  blurb: "Every blow was at least a thousand. Songs pay well, scars are real.",
  change(stats) {
    stats.push *= 1.35
    stats.goldShare *= 1.3
    stats.health = Math.round(stats.health * 0.85)
  },
}
