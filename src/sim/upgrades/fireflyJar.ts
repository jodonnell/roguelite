import type { Upgrade } from "./upgrade"

/** They are only visiting, so they do less than the witch's, and rest longer. */
const FIREFLY_DAMAGE = 8
const FIREFLY_REST = 75

export const fireflyJar: Upgrade = {
  name: "Jar With a Loose Lid",
  blurb: "A firefly for every heir, and one more for the witch.",
  feather: 6,
  levels: 3,
  cost: 420,
  growth: 2.4,
  needs: { type: "bosses", count: 1 },
  change(stats, level) {
    if (stats.fireflies === 0) {
      stats.fireflyDamage = FIREFLY_DAMAGE
      stats.fireflyRest = FIREFLY_REST
    }
    stats.fireflies += level
  },
}
