import { boxOf } from "@/src/sim/body"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  follow,
  type Spell,
  tell,
} from "./spell"

export const GATHERING_STEPS = 24
export const FLARING_STEPS = 16
/** How far it gets with all of one's health, and with none. */
const LEAST_REACH = 150
const MOST_REACH = 430
/** The same for what it takes, in plain blows. */
const LEAST_DAMAGE = 1
const MOST_DAMAGE = 6

const between = (from: number, to: number, part: number) =>
  from + (to - from) * part

/** How much health is missing, where the last of it counts most. */
const lackOf = ({ hero, stats }: Run) =>
  (1 - Math.min(1, hero.health / stats.health)) ** 1.8

const flare = (run: Run, wick: Conjured) => {
  const { hero } = run
  const { x } = hero
  const y = hero.y - hero.height / 2
  const isIn = (box: ReturnType<typeof boxOf>) => {
    const across = Math.max(box.left - x, 0, x - box.right)
    const down = Math.max(box.top - y, 0, y - box.bottom)
    return Math.hypot(across, down) < wick.reach
  }
  const damage = wick.might * between(LEAST_DAMAGE, MOST_DAMAGE, lackOf(run))
  for (const foe of foesHere(run)) {
    if (boxesOf(foe).some(isIn)) hurtFoe(run, foe, damage, awayFrom(x, foe.x))
  }
  for (const shot of run.shots) {
    if (shot.isFriendly || !isIn(boxOf(shot))) continue
    run.shots = run.shots.filter((other) => other !== shot)
    const middle = shot.y - shot.height / 2
    run.events.push({ type: "burst", x: shot.x, y: middle, shot: shot.look })
  }
}

export const downToTheWick: Spell = {
  name: "Down to the Wick",
  blurb: "Burn all enemies around you. The less health, the harder.",
  cost: 170,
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
    thing.reach = between(LEAST_REACH, MOST_REACH, lackOf(run))
    if (thing.age < GATHERING_STEPS) return true
    become(thing, "flare")
    tell(run, thing, "struck")
    flare(run, thing)
    return true
  },
}
