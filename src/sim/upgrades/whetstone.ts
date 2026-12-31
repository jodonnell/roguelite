import { type Upgrade, upTo } from "./upgrade"

/** The first saves each hero a blow on one of the first foes. */
const STEPS = [0.16, 0.055, 0.045, 0.04, 0.035] as const

export const whetstone: Upgrade = {
  name: "River Whetstone",
  does: "You hit harder.",
  joke: "It was such a calm river, before.",
  shows: "damage",
  branch: "strike",
  place: 0,
  levels: 5,
  cost: 60,
  growth: 1.35,
  change(stats, level) {
    stats.might += upTo(STEPS, level)
  },
}
