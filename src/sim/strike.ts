import { type Box, boxOf, overlaps } from "./body"
import { hasSpikes } from "./grid"
import { bounce, type Hero, isPlunging, swingPhase } from "./hero"
import { hurtFoe } from "./hurt"
import type { Run } from "./state"
import type { Stats } from "./stats"
import { cutShots } from "./stepShots"

/** A swing also gets what is just over the head, and close behind the hand. */
const SWING_OVER = 50
const SWING_BEHIND = 20
/** And in the air, what is a little under the feet. */
const SWING_UNDER = 30
/** A plunge hits what is this near to the feet. */
const PLUNGE_UNDER = 36
const PLUNGE_ASIDE = 18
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

/** Hits what is in a box, each thing only once. Tells whether there was any. */
const hitIn = (run: Run, box: Box, damage: number): boolean => {
  const { hero } = run
  const hits = run.rooms[run.at].foes.filter(
    (foe) => !hero.struck.includes(foe.id) && overlaps(box, boxOf(foe)),
  )
  for (const foe of hits) {
    hero.struck.push(foe.id)
    hurtFoe(run, foe, damage, hero.facing)
  }
  return hits.length > 0
}

const plunge = (run: Run) => {
  const { hero, stats, events } = run
  const { left, right, bottom } = boxOf(hero)
  const under: Box = {
    left: left - PLUNGE_ASIDE,
    right: right + PLUNGE_ASIDE,
    top: bottom - PLUNGE_ASIDE,
    bottom: bottom + PLUNGE_UNDER,
  }
  const { grid } = run.rooms[run.at]
  const isOnSpikes = hasSpikes(grid, left, right, under.bottom)
  if (hitIn(run, under, stats.damage * stats.plunge) || isOnSpikes) {
    bounce(hero, stats, events)
  }
}

/** Hits whatever the hero's weapon is on. */
export const strike = (run: Run) => {
  const { hero, stats } = run
  if (isPlunging(hero)) plunge(run)
  const box = swingBox(hero, stats)
  if (box) cutShots(run, box)
  if (!box || !hitIn(run, box, stats.damage)) return
  if (hero.isGrounded) hero.vx = -hero.facing * RECOIL
  else hero.vy = Math.min(hero.vy, -AIR_LIFT)
}
