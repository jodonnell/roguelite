import type { Upgrade } from "./upgrade"

export const atticKey: Upgrade = {
  name: "The Attic Key",
  blurb: "Something of the family's waits by the door. Take it, or don't.",
  brings: [
    "A weapon from the attic stands where each run begins.",
    "Two weapons, to choose from.",
    "Two weapons, and a spell to read.",
  ],
  branch: "gold",
  place: 2,
  levels: 3,
  cost: 360,
  growth: 1.56,

  change(stats, level) {
    stats.atticWeapons = Math.min(2, level)
    if (level >= 3) stats.atticSpell = true
  },
}
