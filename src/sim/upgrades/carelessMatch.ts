import type { Upgrade } from "./upgrade"

export const carelessMatch: Upgrade = {
  name: "The Careless Match",
  blurb: "Where a plunge lands, the floor catches light. Foes find it first.",
  feather: 25,
  levels: 3,
  cost: 220,
  growth: 2.3,
  needs: { type: "lit", upgrade: "heavyHeels", level: 1 },
  change(stats, level) {
    stats.flames = level
  },
}
