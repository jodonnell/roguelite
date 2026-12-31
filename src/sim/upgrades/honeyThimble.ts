import type { Upgrade } from "./upgrade"

export const honeyThimble: Upgrade = {
  name: "Honey Thimble",
  blurb: "Foes that fall leave honey: good for you, and sticky for others.",
  brings: [
    "1 health for each foe. The next one sticks for a moment.",
    "2 health. What is too much is kept, and is lost first.",
    "3 health, twice as much kept. The last of it glues all near.",
  ],
  branch: "life",
  place: 1,
  levels: 3,
  cost: 340,
  growth: 1.64,
  change(stats, level) {
    stats.healthPerFoe = level
    stats.stickSteps = 30 + 15 * level
    stats.honeyKept = [0, 15, 30][level - 1]
    if (level >= 3) stats.potBursts = true
  },
}
