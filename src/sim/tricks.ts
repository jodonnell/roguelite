import { boxOf, type Direction } from "./body"
import type { Foe } from "./foes/foe"
import { hurtFoe } from "./hurt"
import type { Run } from "./state"
import { hitIn } from "./strike"

/*
 * What the upgrades add to a fight that no hero can do by itself. Each does nothing
 * as long as its stat is 0, and works with whatever the hero holds.
 */

const HELM_REACH = 250
/** Thorns stand off a little on both sides. */
const AROUND = 22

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

/** Hits all that the hero dashes through, each once in a dash. */
const scratch = (run: Run) => {
  const { hero, stats } = run
  if (hero.move !== "dash" || stats.dashDamage === 0) return
  if (hero.moveSteps === 0) hero.struck = []
  const { left, right, top, bottom } = boxOf(hero)
  const around = { left: left - AROUND, right: right + AROUND, top, bottom }
  hitIn(run, around, stats.damage * stats.dashDamage)
}

export const stepTricks = (run: Run) => {
  scratch(run)
  answer(run)
}
