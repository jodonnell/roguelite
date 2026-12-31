import { FOE_GRAVITY, type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { ownWays } from "@/src/sim/ownWays"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { ON_FLOOR } from "@/src/sim/stepShots"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  daze,
  foeById,
  foesHere,
  follow,
  isSteady,
  type Spell,
  stun,
  tell,
  worthOf,
} from "./spell"

/** The globe is turned over in so many steps, and for so many the room is as it is. */
export const TURNING_STEPS = 18
export const OVER_STEPS = 80
/** How much faster all falls up in each step, how fast at most, and how far. */
const PULL = 0.9
const FASTEST = 15
const HIGHEST = 9 * CELL
/** What flies is braked while it is stunned, and falls all the same. */
const BRAKING = 0.86
/** What it takes to come down, in plain blows: at least, for each cell, and at most. */
const LEAST_DAMAGE = 0.8
const CELL_DAMAGE = 0.2
const MOST_DAMAGE = 2.4
/** What it takes from those that hold on to the floor. */
const STEADY_DAMAGE = 1.8
const DAZED_STEPS = 45
/** One that hangs somewhere on its way is let go after this. */
const LONGEST_FALL = 120
/** A bathtub falls faster than others. */
const TUB_GRAVITY = 1.7

const isTub = ({ look, spell }: Conjured) =>
  spell === "somebodysBathtub" && look === "standing"

const turnOver = (run: Run, globe: Conjured) => {
  become(globe, "over")
  globe.reach = CELL * 7
  tell(run, globe, "struck")
  for (const foe of foesHere(run)) {
    if (foe.safeSteps > 0 || !isInSight(foe, run)) continue
    if (isSteady(foe)) {
      const damage = globe.might * STEADY_DAMAGE
      hurtFoe(run, foe, damage, awayFrom(run.hero.x, foe.x))
      continue
    }
    const { id, x, y, width, height } = foe
    const lifted = { look: "lifted", foe: id, way: y }
    conjure(run, { spell: "wrongWayUp", ...lifted, x, y, width, height })
  }
  for (const tub of run.conjured) if (isTub(tub)) tub.way = tub.y
}

/** What is thrown falls up too, but for what can't leave the floor. */
const pullUp = (run: Run, globe: Conjured) => {
  for (const shot of run.shots) {
    if (shot.isFriendly || ownWays[shot.look]) continue
    if (ON_FLOOR.includes(shot.look)) continue
    shot.vy = Math.max(-FASTEST, shot.vy - shot.gravity - PULL)
  }
  for (const tub of run.conjured) {
    if (!isTub(tub)) continue
    tub.vy = Math.max(-FASTEST, tub.vy - TUB_GRAVITY - PULL)
    if (globe.age < OVER_STEPS) continue
    become(tub, "falling")
    tub.struck = []
  }
}

const land = (run: Run, thing: Conjured, foe: Foe, far: number) => {
  const damage = Math.min(MOST_DAMAGE, LEAST_DAMAGE + far * CELL_DAMAGE)
  tell(run, thing, "came")
  hurtFoe(run, foe, thing.might * damage, awayFrom(run.hero.x, foe.x))
  daze(foe, DAZED_STEPS)
}

/** One of those that fall the wrong way, and then the right one. */
const stepLifted = (run: Run, thing: Conjured): boolean => {
  const foe = foeById(run, thing.foe)
  if (!foe) return false
  Object.assign(thing, { x: foe.x, y: foe.y, wasX: foe.wasX, wasY: foe.wasY })
  stun(foe, 2)
  if (foe.mood !== "rest") setMood(foe, "idle")
  if (kindOf(foe.kind).flies) {
    foe.vy = Math.min(FASTEST, foe.vy / BRAKING + PULL)
    if (foe.isGrounded && thing.count === 0) {
      thing.count = 1
      land(run, thing, foe, (foe.y - thing.way) / CELL)
    }
    return thing.age < OVER_STEPS
  }
  if (thing.look === "lifted") {
    const isHigh = thing.way - foe.y > HIGHEST
    foe.vy = isHigh
      ? -FOE_GRAVITY
      : Math.max(-FASTEST, foe.vy - FOE_GRAVITY - PULL)
    if (thing.age < OVER_STEPS) return true
    become(thing, "falling")
    thing.way = foe.y
    foe.vy = 0
    return true
  }
  if (!foe.isGrounded) return thing.age < LONGEST_FALL
  land(run, thing, foe, (foe.y - thing.way) / CELL)
  return false
}

export const wrongWayUp: Spell = {
  name: "The Wrong Way Up",
  blurb: "Turn the room over. Who stands falls up, who flies falls down.",
  cost: 170,
  aims: (run) =>
    worthOf(
      foesHere(run).filter((foe) => foe.safeSteps === 0 && isInSight(foe, run)),
    ),
  cast(run) {
    const { x, y, width, height } = run.hero
    conjure(run, { spell: "wrongWayUp", look: "globe", x, y, width, height })
    return true
  },
  step(run, thing) {
    if (thing.foe !== null) return stepLifted(run, thing)
    follow(thing, run)
    if (thing.look === "globe") {
      if (thing.age >= TURNING_STEPS) turnOver(run, thing)
      return true
    }
    pullUp(run, thing)
    return thing.age < OVER_STEPS
  },
}
