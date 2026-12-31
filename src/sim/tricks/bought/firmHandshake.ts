import { mightOf } from "@/src/sim/finds/harm"
import { stagger } from "@/src/sim/furniture/fight"
import type { Harm } from "@/src/sim/heroes/knacks/knack"
import { hurtFoe } from "@/src/sim/hurt"
import { returnShot, sendBack } from "@/src/sim/shotWays"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { show } from "@/src/sim/tricks/around"
import { memoryOf, type Trick } from "./trick"

/** Where the last hand was shaken, and in which step. */
export const shakenOf = memoryOf("firmHandshake", () => ({
  x: 0,
  y: 0,
  at: -Infinity,
}))

/** It has to be met in the first steps of a swing. */
export const IN_TIME = 10
const DAMAGE = 1.5
const REELS = 100
/** What strikes goes on for a while, and doesn't hurt after all. */
const SAFE_STEPS = 34
const FREEZE = 9

/** It comes from ahead, and right as the hero swings. */
const isInTime = ({ hero }: Run, { fromX }: Harm) =>
  hero.move === "swing" &&
  hero.moveSteps <= IN_TIME &&
  (fromX - hero.x) * hero.facing >= 0

export const firmHandshake: Trick = {
  meets(run, harm) {
    const { by } = harm
    if (typeof by !== "object" || !isInTime(run, harm)) return false
    const { hero } = run
    if ("foe" in by) {
      const { foe } = by
      if (foe.mood !== "strike") return false
      hurtFoe(run, foe, mightOf(run) * DAMAGE, hero.facing, { push: 1.6 })
      // Lords only feel it, and go on with what they are at.
      if (!kindOf(foe.kind).isBoss) stagger(foe, 0, REELS)
    } else if ("shot" in by) {
      if (!sendBack(run, by.shot)) returnShot(run, by.shot)
    } else return false
    hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
    run.freeze = Math.max(run.freeze, FREEZE)
    const at = { x: hero.x + hero.facing * 56, y: hero.y - hero.height * 0.55 }
    Object.assign(shakenOf(run), at, { at: run.step })
    show(run, "firmHandshake", "shakes", at)
    return true
  },
}
