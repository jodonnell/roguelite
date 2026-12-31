import type { Upgrade } from "./upgrade"

export const partingWord: Upgrade = {
  name: "The Parting Word",
  does: "Your swings fly on as blades of light.",
  joke: "It always has to have the last one.",
  brings: [
    "Each swing flies a short way.",
    "They fly farther, and hit harder.",
    "Farther again, and they go through everybody.",
  ],
  branch: "strike",
  place: 4,
  isGreat: true,
  levels: 3,
  cost: 900,
  growth: 1.5,
  needs: { type: "deep", count: 1 },
  change(stats, level) {
    stats.charmEvery = 1
    stats.charm = 0.2 + 0.15 * level
    stats.charmSteps = 10 + 6 * level
    if (level >= 3) stats.charmGoesOn = true
  },
}
