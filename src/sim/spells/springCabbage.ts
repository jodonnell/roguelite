import { type Box, boxOf, moveBody, overlaps } from "@/src/sim/body"
import { bounce, isPlunging } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  isFree,
  isMet,
  type Spell,
  tell,
} from "./spell"

const WIDTH = 52
const HEIGHT = 46
/** So far ahead it is not hidden behind the hero. */
const AHEAD = 58
const GRAVITY = 1.2
const GROWING_STEPS = 18
const LASTS = 900
/** What it takes, in plain blows. */
const DAMAGE = 1.5
const FLING_UP = 25
/** Until it has come down again, a foe can do nothing. */
const FLUNG_STEPS = 56
/** From this weight on, nothing is flung. */
const TOO_HEAVY = 5
/** How much higher it throws a hero than a foe does. */
const TRAMPOLINE = 1.4

const fling = (run: Run, cabbage: Conjured) => {
  const box = boxOf(cabbage)
  const foe = foesHere(run).find(
    (one) => one.safeSteps === 0 && isMet(one, box),
  )
  if (!foe) return false
  tell(run, cabbage, "struck")
  hurtFoe(run, foe, cabbage.might * DAMAGE, awayFrom(run.hero.x, foe.x))
  const { weight } = kindOf(foe.kind)
  if (weight < TOO_HEAVY) {
    foe.vx = 0
    foe.vy = -FLING_UP
    foe.stunSteps = FLUNG_STEPS
  }
  return true
}

/** A plunge is meant for what is under it, also in the step in which it lands. */
const throwHero = (run: Run, cabbage: Conjured) => {
  const { hero, stats, events } = run
  if (!isPlunging(hero) && !hero.hasSlammed) return
  if (!overlaps(boxOf(hero), boxOf(cabbage))) return
  bounce(hero, stats, events)
  hero.vy *= TRAMPOLINE
  cabbage.count += 1
  tell(run, cabbage, "worked")
}

export const springCabbage: Spell = {
  name: "Spring Cabbage",
  blurb: "Plant a cabbage. It flings up whoever steps on it.",
  cost: 110,
  cast(run) {
    run.conjured = run.conjured.filter(({ spell }) => spell !== "springCabbage")
    const { x, y, facing } = run.hero
    const ahead = x + facing * AHEAD
    const place: Box = {
      left: ahead - WIDTH / 2,
      right: ahead + WIDTH / 2,
      top: y - HEIGHT,
      bottom: y,
    }
    conjure(run, {
      spell: "springCabbage",
      look: "sprout",
      x: isFree(run.rooms[run.at].grid, place) ? ahead : x,
      y,
      width: WIDTH,
      height: HEIGHT,
    })
    return true
  },
  step(run, thing) {
    thing.vy += GRAVITY
    moveBody(thing, run.rooms[run.at].grid)
    if (thing.look === "sprout") {
      if (thing.age < GROWING_STEPS || !thing.isGrounded) return true
      become(thing, "grown")
      tell(run, thing, "came")
      return true
    }
    throwHero(run, thing)
    if (fling(run, thing)) return false
    if (thing.age < LASTS) return true
    tell(run, thing, "ended")
    return false
  },
}
