import type { Upgrade } from "./upgrade"

export const politeHelm: Upgrade = {
  name: "The Helm That Answers",
  blurb: "Hit the Bellguard, and the helm rings back at all who are near.",
  brings: [
    "The ring hits as hard as a good blow.",
    "It hits half as hard again.",
    "It hits twice as hard as at first, and sends shots back.",
  ],
  feather: 2,
  levels: 3,
  cost: 260,
  growth: 2.3,
  needs: { type: "gone", hero: "bellguard" },
  onlyFor: "bellguard",
  change(stats, level) {
    stats.answer = 0.6 + 0.6 * level
    if (level >= 3) stats.answersShots = true
  },
}
