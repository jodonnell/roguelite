import { launch } from "./shots"
import type { Run } from "./state"

const FIREFLY_SPEED = 15
const FIREFLY_SPREAD = 2.5
const KICKBACK = 3
/** After this many steps a firefly goes out. */
const FIREFLY_STEPS = 70

/** Sends out fireflies, if the hero has any and they have rested. */
export const castSpell = (run: Run) => {
  const { hero, stats, events } = run
  if (hero.spellWait === 0 || hero.spellRest > 0) return
  if (hero.move !== "free" || stats.fireflies === 0) return
  hero.spellWait = 0
  hero.spellRest = stats.fireflyRest
  hero.vx -= hero.facing * KICKBACK
  const x = hero.x + hero.facing * 50
  const y = hero.y - hero.height / 2
  for (let i = 0; i < stats.fireflies; i += 1) {
    launch(run, {
      look: "firefly",
      isFriendly: true,
      size: 34,
      damage: stats.fireflyDamage,
      gravity: 0,
      x,
      y,
      vx: hero.facing * FIREFLY_SPEED,
      lasts: FIREFLY_STEPS,
      seeks: true,
      helpings: stats.helpings,
      vy: (i - (stats.fireflies - 1) / 2) * FIREFLY_SPREAD,
    })
  }
  events.push({ type: "cast", x, y })
}
