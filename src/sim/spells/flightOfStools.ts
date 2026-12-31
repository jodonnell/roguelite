import { boxOf, moveBody } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { AIR_JUMP } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  follow,
  isFree,
  isMet,
  placesOf,
  type Spell,
  tell,
} from "./spell"

const WIDTH = 72
const HEIGHT = 44
/** So many stools there are, with the one that comes at once. */
export const STOOLS = 6
export const LASTS = 540
/** A stool that was jumped from is kicked down, and falls. */
const KICKED = 7
const GRAVITY = 1.3
/** What it takes from whom it lands on, in plain blows. */
const DAMAGE = 1.2
/** It lies there for a moment, with its legs up. */
export const LIES = 26
/** Whoever falls faster than this has nothing left to do about it. */
const FALLS = 9

/** Another stool is there, right under the feet that jump from it. */
const bring = (run: Run, flight: Conjured) => {
  const { x, y } = run.hero
  const { grid } = run.rooms[run.at]
  const under = {
    left: x - WIDTH / 2,
    right: x + WIDTH / 2,
    top: y,
    bottom: y + HEIGHT,
  }
  flight.reach -= 1
  const stool = conjure(run, {
    spell: "flightOfStools",
    look: "stool",
    x,
    y: isFree(grid, under) ? y + HEIGHT : y,
    width: WIDTH,
    height: HEIGHT,
  })
  // They don't all fall over to the same side.
  stool.count = flight.reach
  stool.vy = KICKED
  tell(run, stool, "came")
}

const drop = (run: Run, stool: Conjured): boolean => {
  if (stool.look === "fallen") {
    if (stool.age < LIES) return true
    tell(run, stool, "ended")
    return false
  }
  const { grid } = run.rooms[run.at]
  stool.vy += GRAVITY
  moveBody(stool, grid)
  const box = boxOf(stool)
  for (const foe of foesHere(run)) {
    if (stool.struck.includes(foe.id) || !isMet(foe, box)) continue
    stool.struck.push(foe.id)
    tell(run, stool, "worked")
    hurtFoe(run, foe, stool.might * DAMAGE, awayFrom(stool.x, foe.x))
  }
  if (stool.isGrounded) become(stool, "fallen")
  return stool.y - HEIGHT < grid.length * CELL
}

export const flightOfStools: Spell = {
  name: "A Flight of Footstools",
  blurb: "Jump on thin air. Each footstool then falls on enemies.",
  when: "in the air",
  cost: 120,
  aims({ hero }) {
    const isLost =
      !hero.isGrounded &&
      hero.move === "free" &&
      hero.airJumps === 0 &&
      hero.vy > FALLS
    return isLost ? placesOf([hero]) : []
  },
  cast(run) {
    const { hero, stats } = run
    run.conjured = run.conjured.filter(({ look }) => look !== "flight")
    const { x, y, width, height } = hero
    const spell = "flightOfStools"
    conjure(run, {
      spell,
      look: "flight",
      x,
      y,
      width,
      height,
      reach: STOOLS,
    })
    hero.vy = -stats.jumpSpeed * AIR_JUMP
    hero.isGrounded = false
    hero.isJumping = false
    hero.coyote = 0
    run.events.push({ type: "airJump", x, y })
    return true
  },
  step(run, thing) {
    if (thing.look !== "flight") return drop(run, thing)
    const { hero, stats, events } = run
    follow(thing, run)
    if (events.some(({ type }) => type === "airJump")) bring(run, thing)
    if (thing.reach > 0 && thing.age < LASTS && !run.ending) {
      // There is always one more to jump from.
      hero.airJumps = Math.max(hero.airJumps, 1)
      return true
    }
    hero.airJumps = Math.min(hero.airJumps, stats.airJumps)
    return false
  },
}
