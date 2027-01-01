import { type Upgrade, upTo } from "./upgrade"

/** Few and large, so that each is felt. The first saves each hero a blow on a first foe. */
const STEPS = [0.16, 0.11, 0.1] as const

export const whetstone: Upgrade = {
  name: "River Whetstone",
  does: "You hit harder.",
  joke: "It was such a calm river, before.",
  shows: "damage",
  branch: "strike",
  place: 0,
  levels: 3,
  cost: 60,
  growth: 2.5,
  change(stats, level) {
    stats.might += upTo(STEPS, level)
  },
}
