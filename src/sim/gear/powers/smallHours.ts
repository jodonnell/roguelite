import { WHOLE } from "@/src/sim/gear"
import type { Run } from "@/src/sim/state"
import type { Power } from "./power"
import { tellPower } from "./tell"

const HALF = 0.5
const HARDER = 4 / 3
/** What a hit gives back, as a part of all its health, and how often it can. */
const WARMTH = 0.015
const WARM_REST = 18

const isLow = ({ hero, stats }: Run) => hero.health < stats.health * HALF

export const smallHours: Power = {
  step({ gear: { powers } }) {
    powers.warmRest = Math.max(0, powers.warmRest - 1)
  },
  blow: (run) => (isLow(run) ? HARDER : 1),
  spare(run, lost, count) {
    const { powers } = run.gear
    if (count < WHOLE || lost < run.hero.health) return lost
    if (powers.breaths.includes(run.at) || run.hero.health <= 1) return lost
    powers.breaths.push(run.at)
    tellPower(run, "smallHours", "breath")
    return run.hero.health - 1
  },
  hear(run, count) {
    const { hero, stats, gear, events, ending } = run
    if (count < WHOLE || ending || !isLow(run) || gear.powers.warmRest > 0) {
      return
    }
    if (!events.some(({ type }) => type === "foeHit")) return
    gear.powers.warmRest = WARM_REST
    const warmth = Math.max(1, Math.round(stats.health * WARMTH))
    hero.health = Math.min(stats.health, hero.health + warmth)
    tellPower(run, "smallHours", "warm")
  },
}
