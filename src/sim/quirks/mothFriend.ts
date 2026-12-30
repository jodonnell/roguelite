import type { Quirk } from "./quirk"

export const mothFriend: Quirk = {
  name: "Friend of Moths",
  blurb: "A moth takes the first hit in every room. Not as sturdy otherwise.",
  change(stats) {
    stats.moths = 1
    stats.health = Math.round(stats.health * 0.8)
  },
}
