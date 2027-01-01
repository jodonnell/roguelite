import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood } from "./foe"
import { blowGusts } from "./gusts"
import { leapAtHero } from "./leap"

/** Less of one than its champion blows. */
const GUST = { damage: 9, lasts: 30 }

const leap = leapAtHero({
  noticesWithin: 760,
  idleSteps: 38,
  windupSteps: 50,
  restSteps: 52,
  up: 24,
  across: 11,
  flightSteps: 40,
  slams: (foe, run) => blowGusts(foe, run, GUST),
})

/** The name of its other attack. */
const SNAP = "snap"
/** Whoever is so near before it is snapped at. */
const SNAPS_WITHIN = 2.7 * CELL
const SNAP_WINDUP = 46
const SNAP_STRIKE = 14
const SNAP_REST = 70
/** Its upper half shoots out so far, in so many steps, and is drawn in at the end. */
const SNAP_REACH = 92
const SNAP_OUT = 4
const SNAP_IN = 18
/** What of it does so, from the floor. */
const JAWS = { from: 34, to: 98 }

const isAtItsFeet = (foe: Foe, { hero }: Run) =>
  !foe.reign &&
  // Never twice in a row: then it leaps, however near one stands.
  foe.wary !== SNAP &&
  (hero.x - foe.x) * foe.facing < SNAPS_WITHIN &&
  Math.abs(hero.y - foe.y) < CELL

/** How far its upper half is out, from 0 to 1. */
export const snapOf = ({ mood, moodSteps, attack }: Foe): number => {
  if (attack !== SNAP) return 0
  if (mood === "strike") return Math.min(1, moodSteps / SNAP_OUT)
  if (mood !== "rest") return 0
  return Math.max(0, Math.min(1, (SNAP_REST - moodSteps) / SNAP_IN))
}

const jawsOf = (foe: Foe): Box => {
  const { x, y, facing, width } = foe
  const to = x + facing * (width / 2 + SNAP_REACH * snapOf(foe))
  return {
    left: Math.min(x, to),
    right: Math.max(x, to),
    top: y - JAWS.to,
    bottom: y - JAWS.from,
  }
}

const snap = (foe: Foe) => {
  foe.vx = 0
  if (foe.mood === "windup" && foe.moodSteps >= SNAP_WINDUP)
    setMood(foe, "strike")
  else if (foe.mood === "strike" && foe.moodSteps >= SNAP_STRIKE)
    setMood(foe, "rest")
  else if (foe.mood === "rest" && foe.moodSteps >= SNAP_REST) {
    foe.attack = ""
    setMood(foe, "idle")
  }
}

/**
 * A fat book of many books. It leaps on heroes, and falls apart into leaflets.
 * Who stands right before it is snapped at: get behind it, and hit what lies there.
 */
export const omnibus: FoeKind = {
  name: "Omnibus",
  mark: "m",
  width: 108,
  height: 104,
  health: 38,
  weight: 2.2,
  touch: 17,
  gold: 7,
  // A ward on it, or a thief while all look up.
  goesWith: ["dingle", "overdue", "gavelkind"],
  splitsInto: { kind: "leaflet", count: 3 },
  parts: (foe) =>
    foe.attack === SNAP && (foe.mood === "strike" || foe.mood === "rest")
      ? [{ box: jawsOf(foe), hurts: foe.mood === "strike" }]
      : [],
  act(foe, run) {
    if (foe.attack === SNAP && foe.mood !== "idle") {
      snap(foe)
      return
    }
    const { mood } = foe
    leap(foe, run)
    if (mood !== "idle" || foe.mood !== "windup") return
    foe.attack = isAtItsFeet(foe, run) ? SNAP : ""
    foe.wary = foe.attack
  },
}
