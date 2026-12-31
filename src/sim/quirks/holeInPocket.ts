import type { Quirk } from "./quirk"

export const holeInPocket: Quirk = {
  name: "Hole in the Pocket",
  blurb: "50% more gold, but hits knock some out.",
  change(stats) {
    stats.goldShare *= 1.5
    stats.goldDropped = 0.2
  },
}
