import type { Weapon } from "./weapon"

/** Off its hook at last, and it won't stop for anybody. */
export const chandelier: Weapon = {
  name: "Runaway Chandelier",
  blurb: "Push it round and round you. It is slow to start, and slow to turn.",
  stats: {
    damage: 10,
    push: 1.1,
    plunge: 1.4,
    reach: 200,
    lunge: 0,
    recoil: 0,
    windup: 3,
    active: 2,
    recovery: 6,
    hitFreeze: 4,
    isLoose: true,
    repeats: true,
    way: "chandelier",
  },
}
