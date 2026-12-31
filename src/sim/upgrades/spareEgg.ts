import type { Upgrade } from "./upgrade"

export const spareEgg: Upgrade = {
  name: "The Spare Egg",
  does: "Fall, and get up again once.",
  joke: "Nobody asks whose egg it was.",
  brings: [
    "You get up with a third of your health.",
    "With more than half, and shells fly.",
  ],
  branch: "life",
  place: 4,
  isGreat: true,
  levels: 2,
  cost: 1000,
  growth: 1.7,
  needs: { type: "deep", count: 1 },
  change(stats, level) {
    stats.eggs = 1
    stats.eggHealth = 0.1 + 0.25 * level
    if (level >= 2) stats.shellDamage = 3
  },
}
