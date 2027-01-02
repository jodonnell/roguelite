import type { Upgrade } from "./upgrade"

export const secondWave: Upgrade = {
  name: "The Second Wave",
  does: "Come up from a dive with a wave.",
  joke: "The first one went to look for the bathroom.",
  brings: [
    "It rolls to both sides.",
    "The waves hit harder.",
    "The waves roll back from the walls.",
  ],
  branch: "angler",
  place: 1,
  levels: 3,
  cost: 500,
  growth: 1.5,
}
