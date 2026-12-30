import type { Quirk } from "./quirk"

export const holeInPocket: Quirk = {
  name: "Hole in the Pocket",
  blurb: "Finds much more gold, and drops some at every hit.",
  change(stats) {
    stats.goldShare *= 1.5
    stats.goldDropped = 0.2
  },
}
