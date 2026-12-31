import { type Box, boxOf, moveBody, overlaps } from "@/src/sim/body"
import { CHAMPION_WEIGHT, isAtTrick } from "@/src/sim/champions/champion"
import { CELL } from "@/src/sim/grid"
import { bounce, isPlunging } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import { walkTo } from "@/src/sim/slopes"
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
/** Longer than a foe is in the air: nobody is thrown twice who can walk away. */
const REGROWING_STEPS = 80
/** So many foes it flings, one after another. */
const FLINGS = 3
const LASTS = 900
/** Whoever walks here from no farther than this is soon on it. */
const COMES_FROM = 360
/** What it takes, in plain blows. */
const DAMAGE = 1.5
const FLING_UP = 25
/** Until it has come down again, a foe can do nothing. */
const FLUNG_STEPS = 56
/** From this weight on, nothing is flung. */
const TOO_HEAVY = 5
/** How much higher it throws a hero than a foe does. */
const TRAMPOLINE = 1.4

/** A step ahead, along the ground there is or off its edge. Else at the feet. */
const placeFor = (run: Run) => {
  const { grid } = run.rooms[run.at]
  const { x, y, facing } = run.hero
  const ahead = x + facing * AHEAD
  // All of it has to be on the slope, and not only its middle.
  const edge = walkTo(grid, { x, y }, ahead + (facing * WIDTH) / 2)
  const ground = edge === null ? null : walkTo(grid, { x, y }, ahead)
  if (ground !== null) return { x: ahead, y: ground }
  const box: Box = {
    left: ahead - WIDTH / 2,
    right: ahead + WIDTH / 2,
    top: y - HEIGHT,
    bottom: y,
  }
  return { x: isFree(grid, box) ? ahead : x, y }
}

const fling = (run: Run, cabbage: Conjured) => {
  const box = boxOf(cabbage)
  const foe = foesHere(run).find(
    (one) => one.safeSteps === 0 && isMet(one, box),
  )
  if (!foe) return false
  tell(run, cabbage, "struck")
  hurtFoe(run, foe, cabbage.might * DAMAGE, awayFrom(run.hero.x, foe.x))
  const { weight } = kindOf(foe.kind)
  if (weight < TOO_HEAVY && !isAtTrick(foe)) {
    const heft = foe.reign ? CHAMPION_WEIGHT : 1
    foe.vx = 0
    foe.vy = -FLING_UP / heft
    foe.stunSteps = Math.ceil(FLUNG_STEPS / heft)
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
  blurb: "Plant a cabbage that flings enemies up. It does so three times.",
  cost: 110,
  aims(run) {
    const place = placeFor(run)
    const comes = foesHere(run).some(
      ({ x, y, vx, isGrounded, kind }) =>
        isGrounded &&
        kindOf(kind).weight < TOO_HEAVY &&
        Math.abs(y - place.y) < HEIGHT &&
        Math.abs(x - place.x) < COMES_FROM &&
        vx * (place.x - x) > 0,
    )
    return comes ? [place] : []
  },
  cast(run) {
    run.conjured = run.conjured.filter(({ spell }) => spell !== "springCabbage")
    const place = placeFor(run)
    conjure(run, {
      spell: "springCabbage",
      look: "sprout",
      ...place,
      width: WIDTH,
      height: HEIGHT,
      reach: FLINGS,
    })
    return true
  },
  step(run, thing) {
    thing.vy += GRAVITY
    const { grid } = run.rooms[run.at]
    moveBody(thing, grid)
    // There are holes without a floor.
    if (thing.y - HEIGHT > grid.length * CELL) return false
    if (thing.look === "sprout") {
      const grows = thing.reach < FLINGS ? REGROWING_STEPS : GROWING_STEPS
      if (thing.age < grows || !thing.isGrounded) return true
      become(thing, "grown")
      tell(run, thing, "came")
      return true
    }
    throwHero(run, thing)
    if (fling(run, thing)) {
      thing.reach -= 1
      become(thing, "sprout")
      return thing.reach > 0
    }
    if (thing.age < LASTS) return true
    tell(run, thing, "ended")
    return false
  },
}
