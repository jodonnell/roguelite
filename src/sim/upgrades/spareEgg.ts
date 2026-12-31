import type { Upgrade } from "./upgrade"

export const spareEgg: Upgrade = {
  name: "The Spare Egg",
  blurb: "Fall, hatch, and get up again. Once in a run.",
  brings: ["Hatch with a third of all health.", "Hatch with more than half."],
  feather: 5,
  levels: 2,
  cost: 300,
  growth: 2.6,
  needs: { type: "lit", upgrade: "porridge", level: 3 },
  change(stats, level) {
    stats.eggs = 1
    stats.eggHealth = 0.1 + 0.25 * level
  },
}
