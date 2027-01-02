import { type Box, boxOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import { takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  follow,
  placesOf,
  type Spell,
  tell,
} from "./spell"

export const GATHERING_STEPS = 24
export const FLARING_STEPS = 16
/** How far it gets with all of one's health, and with none. */
const LEAST_REACH = 150
const MOST_REACH = 430
/** With more than this part of its health, a hero does better to wait. */
const LOW = 0.5
/** The same for what it takes, in plain blows. */
const LEAST_DAMAGE = 1
const MOST_DAMAGE = 6

const between = (from: number, to: number, part: number) =>
  from + (to - from) * part

/** How much health is missing, where the last of it counts most. */
const lackOf = ({ hero, stats }: Run) =>
  (1 - Math.min(1, hero.health / stats.health)) ** 1.8

const reachOf = (run: Run) => between(LEAST_REACH, MOST_REACH, lackOf(run))

/** Whether any of a box is so near to the middle of the hero. */
const isNear = ({ hero }: Run, box: Box, reach: number) => {
  const { x } = hero
  const y = hero.y - hero.height / 2
  const across = Math.max(box.left - x, 0, x - box.right)
  const down = Math.max(box.top - y, 0, y - box.bottom)
  return Math.hypot(across, down) < reach
}

const isReached = (run: Run, foe: Foe, reach: number) =>
  boxesOf(foe).some((box) => isNear(run, box, reach))

const flare = (run: Run, wick: Conjured) => {
  const { x } = run.hero
  const damage = wick.might * between(LEAST_DAMAGE, MOST_DAMAGE, lackOf(run))
  for (const foe of foesHere(run)) {
    if (isReached(run, foe, wick.reach))
      hurtFoe(run, foe, damage, awayFrom(x, foe.x))
  }
  for (const shot of run.shots) {
    if (shot.isFriendly || !isNear(run, boxOf(shot), wick.reach)) continue
    takeAway(run, shot)
    const middle = shot.y - shot.height / 2
    run.events.push({ type: "burst", x: shot.x, y: middle, shot: shot.look })
  }
}

export const downToTheWick: Spell = {
  name: "Down to the Wick",
  blurb: "Burn all enemies around you. The less health you have, the harder.",
  cost: 170,
  aims(run) {
    if (run.hero.health > run.stats.health * LOW) return []
    const reach = reachOf(run)
    return placesOf(foesHere(run).filter((foe) => isReached(run, foe, reach)))
  },
  cast(run) {
    const { x, y, width, height } = run.hero
    const spell = "downToTheWick"
    conjure(run, { spell, look: "wick", x, y, width, height })
    return true
  },
  step(run, thing) {
    if (thing.look === "flare") return thing.age < FLARING_STEPS
    follow(thing, run)
    if (run.hero.move === "hurt" || run.ending === "fallen") {
      tell(run, thing, "ended")
      return false
    }
    // It is seen all the time how far it will get.
    thing.reach = reachOf(run)
    if (thing.age < GATHERING_STEPS) return true
    become(thing, "flare")
    tell(run, thing, "struck")
    flare(run, thing)
    return true
  },
}
