import type { Quirk } from "./quirk"

export const holeInPocket: Quirk = {
  name: "Hole in the Pocket",
  blurb: "50% more gold. Each hit on you spills a fifth of it.",
  change(stats) {
    stats.goldShare *= 1.5
    stats.goldDropped = 0.2
  },
}
