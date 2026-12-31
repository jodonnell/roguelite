import { dipperBox } from "@/src/sim/heroes/knacks/bees/order"
import { boxOf, type Direction, moveBody, overlaps } from "@/src/sim/body"
import { CELL, slantsIn } from "@/src/sim/grid"
import { bounce, isPlunging } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { swingBox } from "@/src/sim/strike"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  isFree,
  isMet,
  placesOf,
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
  /** On a slope, what is higher there than the ground at the middle of the tub. */
  const over = slantsIn(grid).slopes ? WIDTH / 2 : 0
  let x = hero.x
  let y = hero.y - over
  let way = hero.y
  for (let ahead = -AHEAD; ahead <= AHEAD; ahead += 10) {
    const place = hero.x + hero.facing * ahead
    const ground = walkTo(grid, hero, place) ?? hero.y
    if (!isFree(grid, boxAt(place, ground - over))) continue
    x = place
    y = ground - over
    way = ground
  }
  while (hero.y - y < ABOVE && isFree(grid, boxAt(x, y - 10))) y -= 10
  return { x, y, way }
}

const hitAll = (run: Run, tub: Conjured, damage: number, way?: Direction) => {
  const box = boxOf(tub)
  for (const foe of foesHere(run)) {
    if (tub.struck.includes(foe.id) || !isMet(foe, box)) continue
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

/** Whether it has got out at a door. There it would go on for ever. */
const isGone = ({ rooms, at }: Run, tub: Conjured) => {
  const { grid } = rooms[at]
  const { left, right, top } = boxOf(tub)
  return right < 0 || left > grid[0].length * CELL || top > grid.length * CELL
}

/** A blow sends it off, each swing once. */
const shove = (run: Run, tub: Conjured) => {
  const { hero, stats } = run
  const { thrown } = hero
  const weapon = thrown
    ? boxOf(thrown)
    : (swingBox(hero, stats) ?? dipperBox(run))
  if (!weapon || tub.swing === hero.swings) return
  if (!overlaps(weapon, boxOf(tub))) return
  tub.swing = hero.swings
  tub.vx = hero.facing * SHOVED
  tub.struck = []
  run.freeze = Math.max(run.freeze, SHOVE_FREEZE)
  tell(run, tub, "worked")
}

const slide = (run: Run, tub: Conjured): boolean => {
  const { vx } = tub
  const { hitWall } = moveBody(tub, run.rooms[run.at].grid)
  if (isGone(run, tub)) return false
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
  blurb: "Drop a bathtub on enemies. Hit it, and it slides into the rest.",
  cost: 130,
  aims(run) {
    const { x, y, way } = placeFor(run)
    const sides = { left: x - WIDTH / 2, right: x + WIDTH / 2 }
    const box = { ...sides, top: y - HEIGHT, bottom: way }
    return placesOf(foesHere(run).filter((foe) => isMet(foe, box)))
  },
  cast(run) {
    const spell = "somebodysBathtub"
    const place = placeFor(run)
    const size = { width: WIDTH, height: HEIGHT }
    // It falls past all platforms down to the ground that the hero stands on.
    conjure(run, { spell, look: "falling", ...place, ...size })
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
      return !isGone(run, thing)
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
