import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import { foeWith } from "@/src/sim/foes/foe"
import type { Box } from "@/src/sim/body"
import type { Hero } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  aimOf,
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  foesInSight,
  follow,
  isMet,
  placesOf,
  type Spell,
  tell,
} from "./spell"

const SPEED = 18
const LASTS = 34
/** Whoever winds up nearer than this is better flown away from, or through. */
const DANGER = 380
/** How sharply it turns to where the arrows point, in each step. */
const TURN = 0.15
/** What falling adds to its speed before it is moved, on its way down and up. */
const FALLING = 1.35
const RISING = 1
/** What it takes from those that it flies through, in plain blows. */
const CUT = 0.7
/** What a blow out of it takes besides, in plain blows. */
const EDGE = 1.6
/** What is left of its speed in the end. */
const LEFT_OVER = 0.45

/** For so long nothing hurts the hero after its blow has landed. */
const LEAVING_STEPS = 16
/** Nor before, unless the blow is held back for longer than this. */
const STRIKING_STEPS = 24

const isStriking = ({ move }: Hero) => move === "swing" || move === "plunge"

const steer = ({ hero }: Run, dart: Conjured, aim: number) => {
  const { held } = hero
  if (held.left || held.right || held.up || held.down) {
    const off = atan2Of(sinOf(aim - dart.way), cosOf(aim - dart.way))
    dart.way += Math.max(-TURN, Math.min(TURN, off))
  }
  const [right, down] = [cosOf(dart.way), sinOf(dart.way)]
  if (Math.abs(right) > 0.2) hero.facing = right < 0 ? -1 : 1
  hero.vx = right * SPEED
  const fast = down * SPEED
  hero.vy = fast - (fast < RISING ? RISING : FALLING)
}

/** It is long and thin, whichever way it flies. */
const LONG = 58
const THIN = 28

const boxOfDart = ({ x, y, height, way }: Conjured): Box => {
  const [across, along] = [Math.abs(cosOf(way)), Math.abs(sinOf(way))]
  const wide = across * LONG + along * THIN
  const high = along * LONG + across * THIN
  const middle = y - height / 2
  return {
    left: x - wide,
    right: x + wide,
    top: middle - high,
    bottom: middle + high,
  }
}

const cut = (run: Run, dart: Conjured) => {
  const box = boxOfDart(dart)
  for (const foe of foesHere(run)) {
    if (dart.struck.includes(foe.id) || !isMet(foe, box)) continue
    dart.struck.push(foe.id)
    hurtFoe(run, foe, dart.might * CUT, awayFrom(0, cosOf(dart.way)))
  }
}

/** The blow that ends the flight hits all that it meets once more. */
const strikeOut = (run: Run, edge: Conjured): boolean => {
  const { hero } = run
  const hit = run.events.flatMap((event) =>
    event.type === "foeHit" ? [event] : [],
  )
  for (const { foe: id, direction } of hit) {
    const foe = foeWith(run, id)
    if (foe) hurtFoe(run, foe, edge.might * EDGE, direction)
  }
  if (hit.length > 0) tell(run, edge, "struck")
  const isOver = hit.length > 0
  // It may well be in the middle of whom it strikes.
  const safeFor = isOver ? LEAVING_STEPS : edge.age < STRIKING_STEPS ? 2 : 0
  hero.safeSteps = Math.max(hero.safeSteps, safeFor)
  return !isOver && (isStriking(hero) || hero.thrown !== null)
}

/** Whether the hero is folded up, and nothing else of it is there. */
export const isDart = ({ conjured }: Run): boolean =>
  conjured.some(({ look }) => look === "dart")

export const paperDart: Spell = {
  name: "Paper Dart",
  blurb: "Fly through enemies. Attack in flight for a hard hit.",
  cost: 85,
  aims(run) {
    const near = foesInSight(run, run.hero, DANGER)
    const isInDanger = near.some(({ mood }) => mood === "windup")
    return isInDanger ? placesOf([run.hero]) : []
  },
  cast(run) {
    const { x, y, width, height } = run.hero
    const dart = conjure(run, {
      spell: "paperDart",
      look: "dart",
      x,
      y,
      width,
      height,
      way: aimOf(run),
    })
    steer(run, dart, dart.way)
    return true
  },
  step(run, thing) {
    const { hero } = run
    follow(thing, run)
    if (thing.look === "edge") return strikeOut(run, thing)
    if (isStriking(hero)) {
      become(thing, "edge")
      hero.safeSteps = Math.max(hero.safeSteps, 2)
      thing.reach = run.stats.reach
      return true
    }
    const isStopped = thing.age > 1 && hero.vx === 0 && Math.abs(hero.vy) < 1
    // A dash, a jump and a wall end it.
    const isOver = hero.move !== "free" || hero.isJumping || isStopped
    if (isOver || thing.age > LASTS) {
      tell(run, thing, "ended")
      if (isOver) return false
      hero.vx *= LEFT_OVER
      hero.vy *= LEFT_OVER
      return false
    }
    hero.safeSteps = Math.max(hero.safeSteps, 2)
    cut(run, thing)
    steer(run, thing, aimOf(run))
    return true
  },
}
