import { boxOf, isLedgeAhead, overlaps } from "@/src/sim/body"
import { stingFoe } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { isRobbed } from "@/src/sim/trinkets/robbed"
import { type Foe, type FoeKind, wayToHero } from "./foe"
import { leapAtHero } from "./leap"

/** It burns for so long at most, and hardly waits any more. */
const BURNS_FOR = 300
/** Where it comes down from a leap, all of it goes up at once. */
const FLARE = { look: "puddle", size: 56, damage: 9, lasts: 16 } as const
/** The flames on the back of a beetle are so high. */
const FLAMES = 24

/** Whether something sets it on fire now: burning wax, a candle, or another page. */
const isKindled = (foe: Foe, run: Run) => {
  const box = boxOf(foe)
  return (
    run.shots.some(
      (shot) =>
        shot.look === "puddle" &&
        !shot.isFriendly &&
        overlaps(box, boxOf(shot)),
    ) ||
    run.rooms[run.at].foes.some((other) => {
      const isTorch =
        other.kind === "candleback" &&
        (foe.mood === "strike" || other.mood === "strike") &&
        !isRobbed(run, other)
      if (other === foe || !(isTorch || other.alight > 0)) return false
      const { top, ...rest } = boxOf(other)
      return overlaps(box, { ...rest, top: isTorch ? top - FLAMES : top })
    })
  )
}

const tell = (foe: Foe, run: Run, what: string) =>
  run.events.push({
    type: "antic",
    foe: "leaflet",
    what,
    x: foe.x,
    y: foe.y - foe.height / 2,
  })

/** All that is left of it is ashes, if no ward keeps it. Tells whether it is gone. */
const burnUp = (foe: Foe, run: Run): boolean => {
  tell(foe, run, "burnt")
  if (stingFoe(run, foe, foe.health)) return true
  foe.alight = 1
  return false
}

/** Has a page burn that has caught fire. Tells whether it is all gone. */
const burn = (foe: Foe, run: Run): boolean => {
  // The first page of all is too proud for that.
  if (foe.alight === 0) {
    if (foe.reign || !isKindled(foe, run)) return false
    foe.alight = BURNS_FOR
    tell(foe, run, "kindled")
    return false
  }
  if (foe.mood === "idle" || foe.mood === "rest") foe.moodSteps += 1
  foe.alight -= 1
  return foe.alight <= 0 && burnUp(foe, run)
}

const leap = leapAtHero({
  noticesWithin: 480,
  idleSteps: 24,
  windupSteps: 44,
  restSteps: 32,
  up: 13,
  across: 8,
  flightSteps: 22,
})

/** In between it skips after the hero, a little every so many steps, as fleas do. */
const SKIPS_EVERY = 22
const SKIP = { up: 7, across: 3.4 } as const
const COMES_FROM = 900
/** So near they mill about. */
const MILLS_WITHIN = 130

const skip = (foe: Foe, run: Run) => {
  const { x, distance } = wayToHero(foe, run)
  if (!foe.isGrounded || foe.mood !== "idle") return
  // Each of a heap has a beat of its own.
  if ((run.step + foe.id * 7) % SKIPS_EVERY !== 0) return
  const isComing = Math.abs(x) > MILLS_WITHIN && distance < COMES_FROM
  const to = isComing ? Math.sign(x) : (foe.id + run.step) % 2 ? 1 : -1
  const ahead = to < 0 ? -1 : 1
  foe.vy = -SKIP.up
  if (!isLedgeAhead(foe, run.rooms[run.at].grid, ahead))
    foe.vx = ahead * SKIP.across
}

/**
 * Loose pages, each no larger than a hand, that come in heaps and skip about. One blow
 * is enough for as many as it meets. Fire sets them alight: then each leaps once more,
 * and goes up in a flare where it comes down, which may light the next.
 */
export const leaflet: FoeKind = {
  name: "Leaflet",
  mark: "l",
  width: 36,
  height: 36,
  health: 5,
  weight: 0.5,
  touch: 9,
  gold: 1,
  swarm: 5,
  goesWith: ["biter", "lumbago", "hushpuppet", "fortywink", "puddlewick"],
  bestWith: ["puddlewick"],
  act(foe, run) {
    if (burn(foe, run)) return
    const { mood } = foe
    leap(foe, run)
    skip(foe, run)
    if (foe.alight === 0 || mood !== "strike" || foe.mood !== "rest") return
    launch(run, { ...FLARE, gravity: 0, x: foe.x, y: foe.y, vx: 0, vy: 0 })
    burnUp(foe, run)
  },
}
