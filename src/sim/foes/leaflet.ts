import { boxOf, isLedgeAhead, overlaps } from "@/src/sim/body"
import { stingFoe } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { isTooSoon } from "@/src/sim/turns"
import { isRobbed } from "@/src/sim/trinkets/robbed"
import { type Foe, type FoeKind, type Part, turnToHero, wayToHero } from "./foe"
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

/** It opens up to a whole page, folds itself to a dart, and takes aim. */
const WINDUP_STEPS = 62
/** Its last sign comes always so long before it is off. */
const SIGN = 10
export const SIGN_AT = WINDUP_STEPS - SIGN
/** Its nose is stuck in the floor for most of this. */
export const REST_STEPS = 58

const leap = leapAtHero({
  noticesWithin: 480,
  idleSteps: 24,
  windupSteps: WINDUP_STEPS,
  restSteps: REST_STEPS,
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

/** The others duck from where it is done unfolding, the nearest first. */
const HUSHES_AT = 16
const HUSH_SPREADS = 14
const HUSHED_WITHIN = 420
const HUSHED = "hush"

const pagesBeside = (foe: Foe, run: Run) =>
  run.rooms[run.at].foes.filter(
    (other) => other !== foe && other.kind === "leaflet",
  )

/** Whether one beside it takes aim: then all others duck, and it alone stands out. */
const isHushed = (foe: Foe, run: Run) =>
  pagesBeside(foe, run).some(({ mood, moodSteps, x, y }) => {
    const far = Math.hypot(x - foe.x, y - foe.y)
    return (
      mood === "windup" &&
      far < HUSHED_WITHIN &&
      moodSteps > HUSHES_AT + far / HUSH_SPREADS
    )
  })

/** Lies flat, and begins nothing, until the one that takes aim is off. */
const ducks = (foe: Foe, run: Run): boolean => {
  if (foe.reign) return false
  foe.attack = ""
  const isFree = foe.mood === "idle" && foe.isGrounded && foe.alight === 0
  if (!isFree || !isHushed(foe, run)) return false
  foe.attack = HUSHED
  foe.vx = 0
  turnToHero(foe, run)
  return true
}

/** It gives its last sign only once it is its turn, so that nothing comes between. */
const holdsItsSign = (foe: Foe, run: Run) =>
  isTooSoon(foe, run) ||
  pagesBeside(foe, run).some(
    ({ mood, moodSteps }) =>
      mood === "strike" || (mood === "windup" && moodSteps >= foe.moodSteps),
  )

/** Takes aim for as long as it has to, and tells when it is about to let go. */
const aim = (foe: Foe, run: Run) => {
  if (foe.mood !== "windup" || foe.moodSteps !== SIGN_AT) return
  if (holdsItsSign(foe, run)) foe.moodSteps = SIGN_AT - 1
  else tell(foe, run, "sign")
}

/** Unfolded, or stuck on its head, it is larger than a bird, and can be hit there too. */
export const unfolded = (foe: Foe): readonly Part[] => {
  const { mood, moodSteps, facing, x, y, width, height } = foe
  if (mood !== "windup" && mood !== "rest") return []
  // At its last sign it is drawn back, as far as it goes.
  const behind =
    mood === "windup" && moodSteps >= SIGN_AT ? width * 1.55 : width * 1.2
  const ahead = width * 1.2
  const box = {
    left: x - (facing > 0 ? behind : ahead),
    right: x + (facing > 0 ? ahead : behind),
    top: y - height * 1.7,
    bottom: y,
  }
  return [{ box, hurts: false }]
}

/**
 * Loose pages, each no larger than a hand, that come in heaps and skip about. One blow
 * is enough for as many as it meets. Fire sets them alight: then each leaps once more,
 * and goes up in a flare where it comes down, which may light the next.
 */
export const leaflet: FoeKind = {
  name: "Leaflet",
  mark: "l",
  width: 48,
  height: 48,
  health: 5,
  weight: 0.5,
  touch: 9,
  gold: 1,
  swarm: 5,
  parts: unfolded,
  goesWith: ["biter", "lumbago", "hushpuppet", "fortywink", "puddlewick"],
  bestWith: ["puddlewick"],
  act(foe, run) {
    if (burn(foe, run)) return
    const { mood } = foe
    if (ducks(foe, run)) return
    leap(foe, run)
    aim(foe, run)
    skip(foe, run)
    if (foe.alight === 0 || mood !== "strike" || foe.mood !== "rest") return
    launch(run, { ...FLARE, gravity: 0, x: foe.x, y: foe.y, vx: 0, vy: 0 })
    burnUp(foe, run)
  },
}
