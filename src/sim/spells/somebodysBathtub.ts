import { boxOf, type Direction, moveBody, overlaps } from "@/src/sim/body"
import { bounce, isPlunging, swingPhase } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  isFree,
  type Spell,
  tell,
} from "./spell"

const WIDTH = 132
const HEIGHT = 78
const GRAVITY = 1.7
/** How far ahead it comes down, and from how high above the hero's feet. */
const AHEAD = 170
const ABOVE = 460
const LASTS = 600
const SHOVED = 25
const SLIDING = 0.988
const STOPS_BELOW = 3
/** What is left of its speed after a wall, and how many it stands. */
const REBOUND = 0.55
const MOST_WALLS = 3
/** What it takes, in plain blows, when it comes down and when it slides. */
const FALL_DAMAGE = 2
const SLIDE_DAMAGE = 1.8
const LANDING_FREEZE = 4
const SHOVE_FREEZE = 4

/** The place to come down at: ahead, or as near to it as there is room. */
const placeFor = (run: Run) => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const boxAt = (x: number, y: number) => ({
    left: x - WIDTH / 2,
    right: x + WIDTH / 2,
    top: y - HEIGHT,
    bottom: y,
  })
  let x = hero.x
  for (let ahead = -AHEAD; ahead <= AHEAD; ahead += 10) {
    const place = hero.x + hero.facing * ahead
    if (isFree(grid, boxAt(place, hero.y))) x = place
  }
  let y = hero.y
  while (hero.y - y < ABOVE && isFree(grid, boxAt(x, y - 10))) y -= 10
  return { x, y }
}

const hitAll = (run: Run, tub: Conjured, damage: number, way?: Direction) => {
  const box = boxOf(tub)
  for (const foe of foesHere(run)) {
    if (tub.struck.includes(foe.id) || !overlaps(box, boxOf(foe))) continue
    tub.struck.push(foe.id)
    hurtFoe(run, foe, tub.might * damage, way ?? awayFrom(tub.x, foe.x))
  }
}

const land = (run: Run, tub: Conjured) => {
  become(tub, "standing")
  tub.struck = []
  run.freeze = Math.max(run.freeze, LANDING_FREEZE)
  tell(run, tub, "came")
}

/** A blow sends it off, each swing once. */
const shove = (run: Run, tub: Conjured) => {
  const { hero, stats } = run
  if (swingPhase(hero, stats) !== "active" || tub.swing === hero.swings) return
  const front = hero.x + hero.facing * stats.reach
  const { top, bottom } = boxOf(hero)
  const [left, right] = [hero.x, front].sort((a, b) => a - b)
  if (!overlaps({ left, right, top, bottom }, boxOf(tub))) return
  tub.swing = hero.swings
  tub.vx = hero.facing * SHOVED
  tub.struck = []
  run.freeze = Math.max(run.freeze, SHOVE_FREEZE)
  tell(run, tub, "worked")
}

const slide = (run: Run, tub: Conjured): boolean => {
  const { vx } = tub
  const { hitWall } = moveBody(tub, run.rooms[run.at].grid)
  if (hitWall && vx !== 0) {
    tub.count += 1
    tub.struck = []
    tell(run, tub, tub.count < MOST_WALLS ? "struck" : "ended")
    if (tub.count >= MOST_WALLS) return false
    tub.vx = -vx * REBOUND
  }
  if (tub.isGrounded) tub.vx *= SLIDING
  if (Math.abs(tub.vx) < STOPS_BELOW) tub.vx = 0
  else hitAll(run, tub, SLIDE_DAMAGE, tub.vx < 0 ? -1 : 1)
  return true
}

export const somebodysBathtub: Spell = {
  name: "Somebody's Bathtub",
  blurb: "Drops a bathtub ahead. Hit it, and it slides into everyone.",
  cost: 130,
  cast(run) {
    const spell = "somebodysBathtub"
    const place = placeFor(run)
    const size = { width: WIDTH, height: HEIGHT }
    // It falls past all platforms down to where the hero stands.
    conjure(run, { spell, look: "falling", ...place, ...size, way: run.hero.y })
    return true
  },
  step(run, thing) {
    const { hero, stats, events } = run
    thing.vy += GRAVITY
    if (thing.look === "falling") {
      const isAbove = thing.y + thing.vy < thing.way
      moveBody(thing, run.rooms[run.at].grid, isAbove)
      hitAll(run, thing, FALL_DAMAGE)
      if (thing.isGrounded) land(run, thing)
      return true
    }
    if (thing.age > LASTS) {
      tell(run, thing, "ended")
      return false
    }
    shove(run, thing)
    if (isPlunging(hero) && overlaps(boxOf(hero), boxOf(thing))) {
      bounce(hero, stats, events)
    }
    return slide(run, thing)
  },
}
