import type { Weapon } from "./weapon"

/** From a goose who had much to say. What it writes comes true. */
export const quill: Weapon = {
  name: "Unfinished Quill",
  blurb: "Hold, and write with every step and leap. Let go, and it comes true.",
  stats: {
    damage: 7,
    push: 1,
    plunge: 1.3,
    reach: 152,
    lunge: 5,
    windup: 5,
    active: 4,
    recovery: 6,
    hitFreeze: 5,
    way: "quill",
  },
}
