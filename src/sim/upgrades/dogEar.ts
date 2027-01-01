import type { Upgrade } from "./upgrade"

/** The first puts a spell down at the start: see `tricks/bought/dogEar.ts`. */
export const dogEar: Upgrade = {
  name: "The Dog’s Ear",
  does: "A spell waits for you at the start.",
  joke: "The dog hasn’t noticed yet.",
  brings: [
    "Another one each time. Take it along.",
    "And you can cast each found spell twice.",
    "And you can cast each three times.",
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
