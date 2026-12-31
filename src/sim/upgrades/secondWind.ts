import type { Upgrade } from "./upgrade"

export const secondWind: Upgrade = {
  name: "A Second Wind",
  does: "Dash twice in a row.",
  joke: "The first one had an errand to run.",
  brings: ["Two dashes before you have to land.", "Three of them."],
  branch: "dash",
  place: 2,
  isGreat: true,
  levels: 2,
  cost: 800,
  growth: 1.6,
  change(stats, level) {
    stats.dashes += level
  },
}
