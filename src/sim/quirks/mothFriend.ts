import type { Quirk } from "./quirk"

export const mothFriend: Quirk = {
  name: "Friend of Moths",
  blurb: "A moth blocks one hit in every room. 20% less health.",
  change(stats) {
    stats.moths = 1
    stats.health = Math.round(stats.health * 0.8)
  },
}
