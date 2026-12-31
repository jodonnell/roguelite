import { boxOf, overlaps } from "@/src/sim/body"
import { foeOf, hit, mightOf } from "@/src/sim/finds/harm"
import { launch } from "@/src/sim/shots"
import {
  foesAround,
  isHeavy,
  middleOf,
  show,
  wayFrom,
} from "@/src/sim/tricks/around"
import { at, memoryOf, type Trick } from "./trick"

const REACH = [130, 190, 190]
/** How fast those behind are drawn along, as a part of the dash. */
const PART = 0.85
/** For so long after the dash they still bump into others. */
const BUMP_STEPS = 34
const BUMP = [1.2, 2, 2]
const GUST = { size: 64, speed: 17, lasts: 40, part: 1.5 }

const windOf = memoryOf("slipstream", () => ({
  /** Whom it has along, by number, and until when. */
  swept: [] as { id: number; until: number }[],
  wasDashing: false,
}))

export const slipstream: Trick = {
  step(run, level) {
    const { hero, stats } = run
    const wind = windOf(run)
    const isDashing = hero.move === "dash"
    if (isDashing) {
      for (const foe of foesAround(run, at(level, REACH))) {
        if (isHeavy(foe) || foe.safeSteps > 0) continue
        foe.vx = hero.facing * stats.dashSpeed * PART
        foe.stunSteps = Math.max(foe.stunSteps, 12)
        const known = wind.swept.find(({ id }) => id === foe.id)
        const until = run.step + BUMP_STEPS
        if (known) known.until = until
        else {
          wind.swept.push({ id: foe.id, until })
          show(run, "slipstream", "sweeps", middleOf(foe), foe.width)
        }
      }
    } else if (wind.wasDashing && level > 2) {
      show(run, "slipstream", "gust", hero)
      launch(run, {
        look: "gust",
        isFriendly: true,
        size: GUST.size,
        damage: mightOf(run) * GUST.part,
        gravity: 0,
        x: hero.x + hero.facing * GUST.size,
        y: hero.y,
        vx: hero.facing * GUST.speed,
        vy: 0,
        lasts: GUST.lasts,
        goesOn: true,
      })
    }
    wind.wasDashing = isDashing
  },
  hear(run, level) {
    const wind = windOf(run)
    wind.swept = wind.swept.filter(({ until }) => until > run.step)
    for (const { id } of [...wind.swept]) {
      const foe = foeOf(run, id)
      const met =
        foe &&
        run.rooms[run.at].foes.find(
          (one) => one !== foe && overlaps(boxOf(one), boxOf(foe)),
        )
      if (!foe || !met) continue
      wind.swept = wind.swept.filter(
        (one) => one.id !== id && one.id !== met.id,
      )
      show(run, "slipstream", "bump", middleOf(foe), foe.width)
      const damage = mightOf(run) * at(level, BUMP)
      const from = foe.x - wayFrom(run, foe)
      hit(run, met, damage, from)
      hit(run, foe, damage, from)
    }
  },
}
