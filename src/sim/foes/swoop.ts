import { CELL, ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { freeSpot, standsFree } from "./apart"
import { hasClearWay } from "./clearWay"
import { type Foe, flyBy, setMood, turnToHero, wayToHero } from "./foe"

/*
 * What those have in common that dive at the hero from far off: they hang high up and well
 * away, and then come down in one bow through where the hero was as they let go, and on to
 * the other side. There they lie low for a moment. A blow that meets one on its way strikes
 * it out of the air.
 */

/** What its attack is called while it dives, and no blow has met it. */
const DIVES = "dives"
/** And once a blow has struck it out of the air. */
export const DOWNED = "downed"

export type Swoop = Readonly<{
  /** Where it hangs: so far beside the hero, and so high over its feet. */
  aside: number
  above: number
  hoverSpeed: number
  acceleration: number
  /** It dives from here, and not from nearer, where nobody would have time. */
  least: number
  most: number
  /** It looks about for so long before it winds up. */
  waits: number
  /** How fast it gets, and within how many steps. */
  speed: number
  gathers: number
  /** So far beyond where the hero was it still does harm. */
  beyond: number
  /** So much air there is under it as it is lowest. */
  skims: number
}>

const NOTICES = 15 * CELL
/** If others have its places, it tries those that are so much further out. */
const APART = 2.4 * CELL
const AIR = 8
/** It dives only from so high up, unless it can get no higher for so long. */
const LEAST_ABOVE = 2.2 * CELL
const PATIENCE = 120
/** It never takes longer than this. */
const LONGEST = 80
const LIFTS_OFF = 12
const RISES = 8
/** A bow this steep is straight down. */
const STEEPEST = 2.4
/** So much room there has to be under the ceiling, for a hero and a dive. */
const ROOM = 6 * CELL

/** Whether there is room for a dive: it lives only where the ceiling is high. */
export const hasRoomToDive = (grid: Grid, x: number, y: number): boolean => {
  let floor = y
  while (floor < grid.length * CELL && !isStoneAt(grid, x, floor)) floor += CELL
  return floor - ceilingAbove(grid, x, y - 1) >= ROOM
}

/** Hangs up there, and winds up as soon as it is where it likes to be. */
export const hang = (foe: Foe, run: Run, swoop: Swoop, bob: number) => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const { aside, above, hoverSpeed, acceleration } = swoop
  const way = wayToHero(foe, run)
  if (way.distance > NOTICES) {
    const [x, y] = [foe.homeX - foe.x, foe.homeY - foe.y + bob]
    flyBy(foe, x, y, hoverSpeed, acceleration)
    return
  }
  turnToHero(foe, run)
  const side = way.x > 0 ? -1 : 1
  const spots = [0, 1].flatMap((out) =>
    [side, -side].map((to) => {
      const x = hero.x + to * (aside + out * APART)
      const highest = ceilingAbove(grid, x, hero.y - 1) + foe.height + AIR
      return { x, y: Math.max(hero.y - above, highest) }
    }),
  )
  const { x, y } = freeSpot(foe, run, spots)
  flyBy(foe, x - foe.x, y - foe.y + bob, hoverSpeed, acceleration)
  const far = Math.abs(way.x)
  const isPlaced = far > swoop.least && way.distance < swoop.most
  const isHigh = hero.y - foe.y > LEAST_ABOVE || foe.moodSteps > PATIENCE
  if (foe.moodSteps <= swoop.waits || !isPlaced || !isHigh) return
  if (standsFree(foe, run) && hasClearWay(foe, run)) setMood(foe, "windup")
}

/** Lets go: from here on it goes to where the hero is now, and nowhere else. */
export const letGo = (foe: Foe, run: Run, { skims }: Swoop) => {
  turnToHero(foe, run)
  foe.aimX = run.hero.x
  foe.aimY = run.hero.y - skims
  foe.attack = DIVES
  foe.shoved = undefined
  setMood(foe, "strike")
}

/** One step of its dive. Tells whether that is over. */
export const dive = (foe: Foe, swoop: Swoop): boolean => {
  const { speed, gathers, beyond } = swoop
  if (foe.moodSteps > 1 && foe.hitWall) return true
  const ahead = (foe.aimX - foe.x) * foe.facing
  if (ahead < -beyond || foe.moodSteps > LONGEST) return true
  const down = foe.aimY - foe.y
  // The bow that is level where it is lowest is twice as steep here as the way there.
  const steep =
    ahead > foe.width / 4
      ? Math.max(-STEEPEST, Math.min(STEEPEST, (2 * down) / ahead))
      : down / (foe.width / 2)
  const fast = speed * Math.min(1, 0.4 + (0.6 * foe.moodSteps) / gathers)
  const part = fast / Math.hypot(1, steep)
  foe.vx = foe.facing * part
  foe.vy = part * steep
  return false
}

/** Comes to a halt, and down to the floor that the hero was on. */
export const sinkDown = (foe: Foe, { skims }: Swoop, speed: number) => {
  foe.vx *= 0.68
  const left = foe.aimY + skims - foe.y
  foe.vy += (Math.max(-speed, Math.min(speed, left / 4)) - foe.vy) * 0.3
}

/** Goes up again, with so much left of its rest: so it is off the floor as that is over. */
export const liftOff = (foe: Foe, left: number) => {
  if (left < LIFTS_OFF) foe.vy = -RISES
}

/** How a blow throws it then. */
const THROWN = { aside: 9, up: 5 }

/**
 * For `feels`: a blow that meets its dive is the end of that, unless it only stings and so
 * doesn't move it. Tells whether it was one.
 */
export const strikeDown = (foe: Foe, direction: number): boolean => {
  const isMoved = foe.mood === "idle" || foe.shoved !== undefined
  if (foe.attack !== DIVES || !isMoved) return false
  foe.attack = DOWNED
  foe.stunSteps = 0
  foe.shoved = undefined
  foe.vx = direction * THROWN.aside
  foe.vy = -THROWN.up
  setMood(foe, "rest")
  return true
}
