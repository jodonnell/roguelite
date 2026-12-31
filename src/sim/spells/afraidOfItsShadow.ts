import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import {
  become,
  conjure,
  type Conjured,
  foesInSight,
  placesOf,
  type Spell,
  targetOf,
  tell,
} from "./spell"

const REACH = 720
/** So long it takes to get up from the floor. */
export const RISING_STEPS = 22
/** It strikes a little after its owner began to, as shadows do. */
export const LATE_STEPS = 6
/** And then it swings through. */
export const STRIKING_STEPS = 20
/** It has had enough after so many. */
export const BLOWS = 3
const LASTS = 720
/** What a foe takes that hurts by so much, in plain blows. */
const PLAIN_TOUCH = 15
const LEAST = 1.2
const DAMAGE = 2
const MOST = 3

/** As strong as its owner, who has only itself to thank for that. */
const strengthOf = (foe: Foe) => {
  const { touch } = kindOf(foe.kind)
  return Math.max(LEAST, Math.min(MOST, (DAMAGE * touch) / PLAIN_TOUCH))
}

const hasShadow = ({ conjured }: Run, { id }: Foe) =>
  conjured.some(({ look, foe }) => isShadow(look) && foe === id)

const isShadow = (look: string) => look === "shadow" || look === "striking"

/** Whoever is just about to regret it. */
const windingUp = (run: Run) =>
  foesInSight(run, run.hero, REACH).find(
    (foe) => foe.mood === "windup" && !hasShadow(run, foe),
  )

const strike = (run: Run, shadow: Conjured, foe: Foe) => {
  shadow.count += 1
  tell(run, shadow, "struck")
  // It stands before its owner, face to face, and knows each trick of its guard.
  const back = shadow.facing > 0 ? 1 : -1
  hurtFoe(run, foe, shadow.might * strengthOf(foe), back, { isMighty: true })
}

export const afraidOfItsShadow: Spell = {
  name: "Afraid of Its Shadow",
  blurb: "Turn an enemy's shadow against it. It attacks when they do.",
  when: "before an enemy attacks",
  cost: 140,
  aims(run) {
    const foe = windingUp(run)
    return foe ? placesOf([foe]) : []
  },
  cast(run) {
    const foe = windingUp(run) ?? targetOf(run, REACH)
    if (!foe) return false
    run.conjured = run.conjured.filter(({ look }) => !isShadow(look))
    const { id, x, y, width, height } = foe
    conjure(run, {
      spell: "afraidOfItsShadow",
      look: "shadow",
      foe: id,
      x,
      y,
      width,
      height,
      facing: foe.facing > 0 ? -1 : 1,
    })
    return true
  },
  step(run, thing) {
    const foe = foeWith(run, thing.foe)
    if (!foe) {
      tell(run, thing, "ended")
      return false
    }
    const { x, y, wasX, wasY } = foe
    Object.assign(thing, { x, y, wasX, wasY })
    if (thing.look === "striking") {
      if (thing.age === LATE_STEPS) strike(run, thing, foe)
      // One blow for each attack, however long that is.
      if (thing.age < STRIKING_STEPS || foe.mood === "strike") return true
      become(thing, "shadow")
      // It doesn't get up once more, as it stands already.
      thing.age = RISING_STEPS
      if (thing.count < BLOWS) return true
      tell(run, thing, "ended")
      return false
    }
    thing.facing = foe.facing > 0 ? -1 : 1
    if (foe.mood === "strike" && foe.heldSteps === 0) become(thing, "striking")
    if (thing.age < LASTS) return true
    tell(run, thing, "ended")
    return false
  },
}
