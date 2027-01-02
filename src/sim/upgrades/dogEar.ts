import type { Upgrade } from "./upgrade"

/** The first puts a spell down at the start: see `tricks/bought/dogEar.ts`. */
export const dogEar: Upgrade = {
  name: "The Dog’s Ear",
  does: "A spell waits for you at the start.",
  joke: "The dog hasn’t noticed yet.",
  brings: [
    "A different one each run.",
    "You can also cast every spell twice.",
    "You can cast every spell three times.",
  ],
  branch: "finds",
  place: 0,
  levels: 3,
  cost: 180,
  growth: 1.6,
  change(stats, level) {
    stats.casts += level - 1
  },
}
