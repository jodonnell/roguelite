import type { Upgrade } from "./upgrade"

export const sourdoughSpine: Upgrade = {
  name: "Sourdough Spine",
  blurb:
    "Once the Miller's stone swings, no hit stops it, and each costs less.",
  feather: 1,
  levels: 3,
  cost: 260,
  growth: 2.3,
  needs: { type: "gone", hero: "miller" },
  onlyFor: "miller",
  change(stats, level) {
    stats.steadiness = 0.1 + 0.15 * level
  },
}
