import { nip, mightOf } from "@/src/sim/finds/harm"
import {
  foesAround,
  isHeavy,
  middleOf,
  show,
  wayFrom,
} from "@/src/sim/tricks/around"
import { at, memoryOf, type Trick } from "./trick"

const BELOW = 1 / 3
export const BOILS_STEPS = 420
const HARDER = [1.5, 1.5, 2]
const STEAM = { every: 30, reach: 240, part: 0.35 }
const WHISTLE = { reach: 520, speed: 18, up: 8, stun: 30 }

export const boilOf = memoryOf("boilingOver", () => ({
  /** Until when it boils, and the room in which it last did. */
  until: 0,
  at: null as number | null,
  seen: null as number | null,
}))

export const boilingOver: Trick = {
  blow: (run, _, level) =>
    run.step < boilOf(run).until ? at(level, HARDER) : 1,
  step(run, level) {
    const { hero, stats } = run
    const boil = boilOf(run)
    if (run.at !== boil.seen) {
      boil.seen = run.at
      boil.at = null
    }
    const isLow = hero.health <= stats.health * BELOW
    const { foes } = run.rooms[run.at]
    if (isLow && boil.at !== run.at && foes.length > 0) {
      boil.at = run.at
      boil.until = run.step + BOILS_STEPS
      const reach = level > 2 ? WHISTLE.reach : 0
      show(run, "boilingOver", "boils", middleOf(hero), reach)
      for (const foe of foesAround(run, reach)) {
        if (isHeavy(foe)) continue
        foe.vx = wayFrom(run, foe) * WHISTLE.speed
        foe.vy = -WHISTLE.up
        foe.stunSteps = Math.max(foe.stunSteps, WHISTLE.stun)
      }
    }
    if (run.step >= boil.until || level < 2) return
    if ((boil.until - run.step) % STEAM.every !== 0) return
    show(run, "boilingOver", "steams", middleOf(hero), STEAM.reach)
    for (const foe of foesAround(run, STEAM.reach)) {
      nip(run, foe, mightOf(run) * STEAM.part, hero.x)
    }
  },
}
