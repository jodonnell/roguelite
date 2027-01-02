import { type Box, isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const WALK_SPEED = 1.5
const NOTICES = 14 * CELL
const IDLE_STEPS = 60
const WINDUP_STEPS = 60
const STRIKE_STEPS = 16
const REST_STEPS = 96
/** It is so heavy that it takes this long until it has turned round. */
const TURNS_AFTER = 40
/** Its upper half shoots out so far, in so many steps, and is drawn in at the end. */
const REACH = 190
const OUT_STEPS = 6
const IN_STEPS = 26
/** Whoever is nearer before it than this is bitten at. */
const BITES_WITHIN = REACH + 1.5 * CELL
/** What of it does so, from the floor. */
const JAWS = { from: 62, to: 190 }

/** How far its upper half is out, from 0 to 1. */
export const snapOf = ({ mood, moodSteps, attack }: Foe): number => {
  // A champion leaps at times.
  if (attack !== "") return 0
  if (mood === "strike") return Math.min(1, moodSteps / OUT_STEPS)
  if (mood !== "rest") return 0
  return Math.max(0, Math.min(1, (REST_STEPS - moodSteps) / IN_STEPS))
}

const jawsOf = (foe: Foe): Box => {
  const { x, y, facing, width } = foe
  const to = x + facing * (width / 2 + REACH * snapOf(foe))
  return {
    left: Math.min(x, to),
    right: Math.max(x, to),
    top: y - JAWS.to,
    bottom: y - JAWS.from,
  }
}

/**
 * A heap of thick books that fills a doorway, and is hardly faster than one. It bites far
 * ahead, and never behind it: get behind it, and hit what lies there. As it falls, all
 * of its letters get away.
 */
export const omnibus: FoeKind = {
  name: "Omnibus",
  mark: "m",
  width: 196,
  height: 210,
  health: 54,
  weight: 5,
  touch: 17,
  gold: 9,
  // Somebody who keeps the hero busy behind it.
  goesWith: ["alphabite", "gavelkind", "candleback", "dandelord"],
  splitsInto: { kind: "alphabite", count: 4 },
  parts: (foe) =>
    snapOf(foe) > 0 ? [{ box: jawsOf(foe), hurts: foe.mood === "strike" }] : [],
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
