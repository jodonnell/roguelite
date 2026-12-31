import { WHOLE } from "@/src/sim/gear"
import type { Run } from "@/src/sim/state"
import type { Power } from "./power"
import { tellPower } from "./tell"

const HALF = 0.5
const HARDER = 1.5
/** What a hit gives back, as a part of all its health, and how often it can. */
const WARMTH = 0.025
const WARM_REST = 18

/** Whether the hero has so little left that this helps. */
export const isLow = ({ hero, stats }: Run) => hero.health < stats.health * HALF

export const smallHours: Power = {
  step({ gear: { powers } }) {
    powers.warmRest = Math.max(0, powers.warmRest - 1)
  },
  blow: (run) => (isLow(run) ? HARDER : 1),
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
