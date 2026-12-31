import type { Upgrade } from "./upgrade"

export const politeHelm: Upgrade = {
  name: "The Helm That Answers",
  blurb: "Hit the Bellguard, and the helm rings back at all who are near.",
  feather: 2,
  levels: 3,
  cost: 260,
  growth: 2.3,
  needs: { type: "gone", hero: "bellguard" },
  onlyFor: "bellguard",
  change(stats, level) {
    stats.answer = 0.6 + 0.6 * level
  },
}
