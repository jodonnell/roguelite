import { type Box, isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const WIDTH = 258
const HEIGHT = 276
const WALK_SPEED = 1.5
const NOTICES = 14 * CELL
const IDLE_STEPS = 60
export const WINDUP_STEPS = 78
/** It has seen somebody: for so long it only starts, and its strap comes undone. */
export const STARTS = 9
/** Then it opens, and raises all of its pages, until here. */
export const OPENS_BY = 42
/** So long before it lets go, always, it lays them back. */
export const LAST_SIGN = 12
const STRIKE_STEPS = 14
export const REST_STEPS = 100
/** It is so heavy that it takes this long until it has turned round. */
export const TURNS_AFTER = 40
/** Its upper half shoots out so far, in so many steps, and is drawn in at the end. */
const REACH = 180
export const OUT_STEPS = 6
export const IN_STEPS = 42
/** It pulls so often until it has itself together again. */
const PULLS = 3
/** Whoever is nearer before it than this is bitten at. */
const BITES_WITHIN = REACH + 1.5 * CELL
/** What of it does so, from the floor: it comes down with its chin on that. */
const JAWS = { from: 30, to: 200 }
const LIES = { from: 0, to: 176 }
/** So much higher and further back its pages stand, when it is open. */
const SPREADS = { up: 96, back: 236 }

/** Each pull goes fast at first, and then it has to get its breath. */
const pulledIn = (part: number) => {
  const pull = Math.min(PULLS - 1, Math.floor(part * PULLS))
  const left = Math.max(0, 1 - (part * PULLS - pull) * 1.5)
  return (pull + 1 - left * left) / PULLS
}

/** How far its upper half is out, from 0 to 1. */
export const snapOf = ({ mood, moodSteps, attack }: Foe): number => {
  // A champion leaps at times.
  if (attack !== "") return 0
  if (mood === "strike") return Math.min(1, moodSteps / OUT_STEPS)
  if (mood !== "rest") return 0
  const since = moodSteps - (REST_STEPS - IN_STEPS)
  return since <= 0 ? 1 : 1 - pulledIn(Math.min(1, since / IN_STEPS))
}

/** How far its pages stand up behind it, from 0 to 1: they fold as it lets go. */
const openOf = ({ mood, moodSteps, attack }: Foe): number => {
  if (attack !== "") return 0
  if (mood === "windup") return Math.min(1, moodSteps / (OPENS_BY - STARTS))
  return mood === "strike" ? Math.max(0, 1 - moodSteps / OUT_STEPS) : 0
}

/** A champion is larger, and so is all that it puts out. */
const sizeOf = ({ width }: Foe) => width / WIDTH

const jawsOf = (foe: Foe): Box => {
  const { x, y, facing, width } = foe
  const size = sizeOf(foe)
  const to = x + facing * (width / 2 + REACH * size * snapOf(foe))
  const { from, to: high } = foe.mood === "strike" ? JAWS : LIES
  return {
    left: Math.min(x, to),
    right: Math.max(x, to),
    top: y - high * size,
    bottom: y - from,
  }
}

const pagesOf = (foe: Foe): Box => {
  const { x, y, facing, width, height } = foe
  const open = openOf(foe) * sizeOf(foe)
  const back = x - facing * (width / 2 + SPREADS.back * open)
  const front = x + (facing * width) / 2
  return {
    left: Math.min(back, front),
    right: Math.max(back, front),
    // They are up at once, and then spread.
    top: y - height - SPREADS.up * Math.min(1, open * 3),
    bottom: y - height / 2,
  }
}

/**
 * A heap of thick books that fills more than a doorway, and is hardly faster than one. Its
 * strap comes undone, it opens, and raises its pages: then it bites far ahead, and never
 * behind it. Get behind it, and hit what lies there. As it falls, all of its letters get
 * away.
 */
export const omnibus: FoeKind = {
  name: "Omnibus",
  mark: "m",
  width: WIDTH,
  height: HEIGHT,
  health: 54,
  weight: 5,
  touch: 17,
  gold: 9,
  yields: 1,
  // Somebody who keeps the hero busy behind it.
  goesWith: ["alphabite", "gavelkind", "candleback", "dandelord"],
  splitsInto: { kind: "alphabite", count: 4 },
  parts: (foe) => [
    ...(openOf(foe) > 0 ? [{ box: pagesOf(foe), hurts: false }] : []),
    ...(snapOf(foe) > 0
      ? [{ box: jawsOf(foe), hurts: foe.mood === "strike" }]
      : []),
  ],
  act(foe, run) {
    if (foe.isGrounded) foe.vx = 0
    switch (foe.mood) {
      case "idle": {
        const { x } = wayToHero(foe, run)
        const ahead = x * foe.facing
        foe.behindSteps = ahead < 0 ? foe.behindSteps + 1 : 0
        if (foe.behindSteps > TURNS_AFTER) {
          turnToHero(foe, run)
          foe.behindSteps = 0
        }
        const up = Math.abs(run.hero.y - foe.y)
        if (Math.abs(x) > NOTICES || up > 3 * CELL) break
        if (!foe.isGrounded || ahead < 0) break
        const isNear = ahead < foe.width / 2 + BITES_WITHIN
        if (isNear && foe.moodSteps > IDLE_STEPS) setMood(foe, "windup")
        else if (
          ahead > foe.width / 2 + CELL &&
          !isLedgeAhead(foe, run.rooms[run.at].grid, foe.facing)
        )
          foe.vx = foe.facing * WALK_SPEED
        break
      }
      case "windup":
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
