import type { Direction } from "./body"
import type { Foe } from "./foes/foe"
import { hurtFoe } from "./hurt"
import type { Run } from "./state"

/*
 * What the upgrades add to a fight that no hero can do by itself. Each does nothing
 * as long as its stat is 0, and works with whatever the hero holds.
 */

const HELM_REACH = 250

const wayFrom = ({ hero }: Run, { x }: Foe): Direction => (x < hero.x ? -1 : 1)

/** Rings back at all who are near, once the hero has been hit. */
const answer = (run: Run) => {
  const { hero, stats, events } = run
  if (!hero.isStung) return
  hero.isStung = false
  if (stats.answer === 0 || run.ending) return
  const y = hero.y - hero.height / 2
  events.push({ type: "helm", x: hero.x, y })
  for (const foe of run.rooms[run.at].foes) {
    const far = Math.hypot(foe.x - hero.x, foe.y - foe.height / 2 - y)
    if (far > HELM_REACH) continue
    hurtFoe(run, foe, stats.damage * stats.answer, wayFrom(run, foe))
  }
}

export const stepTricks = (run: Run) => {
  answer(run)
}
