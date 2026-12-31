import type { Upgrade } from "./upgrade"

export const sixthBee: Upgrade = {
  name: "The Sixth Bee",
  blurb: "It had been asleep. They all have names, and this one is Edgar.",
  brings: [
    "One more bee fights along.",
    "And another one. Its name is Edgar, too.",
  ],
  branch: "beekeeper",
  place: 0,
  levels: 2,
  cost: 760,
  growth: 1.64,
  change(stats, level) {
    stats.bees += level
  },
}
