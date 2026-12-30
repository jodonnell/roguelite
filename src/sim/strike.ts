import { type Box, boxOf, overlaps } from "./body"
import { type Hero, swingPhase } from "./hero"
import { hurtFoe } from "./hurt"
import type { Run } from "./state"
import type { Stats } from "./stats"

/** A swing also gets what is just over the head, and close behind the hand. */
const SWING_OVER = 50
const SWING_BEHIND = 20
/** And in the air, what is a little under the feet. */
const SWING_UNDER = 30
/** A hit pushes the hero back a little, or holds it up in the air. */
const RECOIL = 4
const AIR_LIFT = 3

/** Where the weapon hits now, if it does. */
const swingBox = (hero: Hero, stats: Stats): Box | null => {
  if (swingPhase(hero, stats) !== "active") return null
  const front = hero.x + hero.facing * stats.reach
  const back = hero.x - hero.facing * SWING_BEHIND
  return {
    left: Math.min(front, back),
    right: Math.max(front, back),
    top: hero.y - hero.height - SWING_OVER,
    bottom: hero.y + (hero.isGrounded ? 0 : SWING_UNDER),
  }
}

/** Hits whatever the hero's weapon is on. */
export const strike = (run: Run) => {
  const { hero, stats } = run
  const box = swingBox(hero, stats)
  if (!box) return
  const hits = run.rooms[run.at].foes.filter(
    (foe) => !hero.struck.includes(foe.id) && overlaps(box, boxOf(foe)),
  )
  if (hits.length === 0) return
  for (const foe of hits) {
    hero.struck.push(foe.id)
    hurtFoe(run, foe, stats.damage, hero.facing)
  }
  if (hero.isGrounded) hero.vx = -hero.facing * RECOIL
  else hero.vy = Math.min(hero.vy, -AIR_LIFT)
}
