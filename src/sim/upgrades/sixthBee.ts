import type { Upgrade } from "./upgrade"

export const sixthBee: Upgrade = {
  name: "The Sixth Bee",
  does: "One more bee fights for you.",
  joke: "They all have names, and this one is Edgar.",
  brings: ["The sixth bee.", "And a seventh. Its name is Edgar, too."],
  branch: "beekeeper",
  place: 1,
  levels: 2,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    stats.bees += level
  },
}
