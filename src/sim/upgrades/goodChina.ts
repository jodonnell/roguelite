import type { Upgrade } from "./upgrade"

export const goodChina: Upgrade = {
  name: "Mother's Good China",
  blurb: "Break a jar at somebody. She would have wanted it.",
  brings: [
    "A jar bursts into three shards, which fly on at the foes.",
    "Four shards, and two off any furniture that you strike.",
    "Shards fly both ways, and through everyone.",
  ],
  branch: "gold",
  place: 1,
  levels: 3,
  cost: 300,
  growth: 1.56,

  change(stats, level) {
    stats.jarShards = level >= 2 ? 4 : 3
    if (level >= 2) stats.splinters = 2
    if (level >= 3) stats.shardsGoOn = true
  },
}
