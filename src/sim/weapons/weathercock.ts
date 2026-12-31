import type { Weapon } from "./weapon"

/** Long, and only its tip is worth anything: whoever holds it keeps away. */
export const weathercock: Weapon = {
  name: "Weathercock",
  blurb: "The beak pecks hard, the pole only prods. Keep your distance.",
  stats: {
    damage: 17,
    nearDamage: 0.3,
    tipFrom: 0.6,
    push: 1.2,
    plunge: 0.7,
    reach: 290,
    over: -36,
    lunge: 0,
    windup: 8,
    active: 4,
    recovery: 13,
  },
}
