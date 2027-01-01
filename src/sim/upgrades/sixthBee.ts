import type { Upgrade } from "./upgrade"

export const sixthBee: Upgrade = {
  name: "The Sixth Bee, and a Friend",
  does: "Two more bees fight for you.",
  joke: "They all have names. The new ones are all Edgar.",
  brings: ["You have seven bees.", "You have nine bees."],
  branch: "beekeeper",
  place: 1,
  levels: 2,
  cost: 500,
  growth: 1.5,
  change(stats, level) {
    stats.bees += 2 * level
  },
}
