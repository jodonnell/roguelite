import type { Upgrade } from "./upgrade"

export const secondWave: Upgrade = {
  name: "The Second Wave",
  does: "Leave the moat, and a wave follows.",
  joke: "The first one was only looking for the bathroom.",
  brings: [
    "It runs off to both sides.",
    "The waves are stronger.",
    "And they roll back from the walls.",
  ],
  branch: "angler",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
}
