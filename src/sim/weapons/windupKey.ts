import type { Weapon } from "./weapon"

/** For the largest toys there ever were. It fits whoever it is put into. */
export const windupKey: Weapon = {
  name: "Wind-Up Key",
  blurb: "Hits wind enemies up. Dash through them to let go.",
  stats: {
    damage: 8,
    push: 0.55,
    plunge: 1.3,
    reach: 150,
    windup: 5,
    active: 4,
    recovery: 8,
    way: "windupKey",
  },
}
