import { mightOf } from "@/src/sim/finds/harm"
import { stagger } from "@/src/sim/furniture/fight"
import type { Foe } from "@/src/sim/foes/foe"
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
  // Long ago. It is a number that a save keeps.
  at: -1000,
  /** The foe that a swing is about to meet in its strike. */
  met: null as number | null,
}))

/** It has to be met in the first steps of a swing. */
export const IN_TIME = 10
const DAMAGE = 1.5
const REELS = 100
/** What strikes goes on for a while, and doesn't hurt after all. */
const SAFE_STEPS = 34
const FREEZE = 9

/** The same foe gives its hand no sooner than after so many steps. */
const RESTS = 60
/** So much harder is a swing that gets to them first. */
const HARDER = 1.8

/** It comes from ahead, and right as the hero swings. */
const isInTime = ({ hero }: Run, { fromX }: Harm) =>
  hero.move === "swing" &&
  hero.moveSteps <= IN_TIME &&
  (fromX - hero.x) * hero.facing >= 0

const shake = (run: Run) => {
  const { hero } = run
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
  run.freeze = Math.max(run.freeze, FREEZE)
  const at = { x: hero.x + hero.facing * 56, y: hero.y - hero.height * 0.55 }
  Object.assign(shakenOf(run), at, { at: run.step })
  show(run, "firmHandshake", "shakes", at)
}

/** Lords only feel it, and go on with what they are at. */
const reel = (foe: Foe) => {
  if (!kindOf(foe.kind).isBoss) stagger(foe, 0, REELS)
}

export const firmHandshake: Trick = {
  meets(run, harm) {
    const { by } = harm
    if (typeof by !== "object" || !isInTime(run, harm)) return false
    const { facing } = run.hero
    if ("foe" in by) {
      const { foe } = by
      if (foe.mood !== "strike") return false
      hurtFoe(run, foe, mightOf(run) * DAMAGE, facing, { push: 1.6 })
      reel(foe)
    } else if ("shot" in by) {
      if (!sendBack(run, by.shot)) returnShot(run, by.shot)
    } else return false
    shake(run)
    return true
  },
  // Most swings get farther than a strike, and meet whoever strikes before that.
  blow(run, { kind, foe }) {
    const shaken = shakenOf(run)
    const isMet = kind === "swing" && foe.mood === "strike"
    shaken.met = isMet && run.step - shaken.at > RESTS ? foe.id : null
    return shaken.met === null ? 1 : HARDER
  },
  hit(run, { foe }) {
    const shaken = shakenOf(run)
    if (shaken.met !== foe.id) return
    shaken.met = null
    reel(foe)
    shake(run)
  },
}
