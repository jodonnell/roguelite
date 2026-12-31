import { launch } from "./shots"
import type { Run } from "./state"

const FIREFLY_SPEED = 15
const FIREFLY_SPREAD = 2.5
const KICKBACK = 3
/** After this many steps a firefly goes out. */
const FIREFLY_STEPS = 70

/** Lets so many fireflies fly from here, the way that the hero looks. */
export const sendFireflies = (
  run: Run,
  count: number,
  damage: number,
  { x, y }: Readonly<{ x: number; y: number }>,
  helpings = run.stats.helpings,
) => {
  for (let i = 0; i < count; i += 1) {
    launch(run, {
      look: "firefly",
      isFriendly: true,
      size: 34,
      damage,
      gravity: 0,
      x,
      y,
      vx: run.hero.facing * FIREFLY_SPEED,
      vy: (i - (count - 1) / 2) * FIREFLY_SPREAD,
      lasts: FIREFLY_STEPS,
      seeks: true,
      helpings,
    })
  }
}

/** Sends out fireflies, if the hero has any and they have rested. */
export const castSpell = (run: Run) => {
  const { hero, stats, events } = run
  if (hero.spellWait === 0 || hero.spellRest > 0) return
  if (hero.move !== "free" || stats.fireflies === 0) return
  hero.spellWait = 0
  hero.spellRest = stats.fireflyRest
  hero.vx -= hero.facing * KICKBACK
  const from = { x: hero.x + hero.facing * 50, y: hero.y - hero.height / 2 }
  sendFireflies(run, stats.fireflies, stats.fireflyDamage, from)
  events.push({ type: "cast", ...from })
}
