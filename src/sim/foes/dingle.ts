import { draw } from "@/src/sim/random"
import {
  type Foe,
  type FoeKind,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const FLOAT_SPEED = 3.4
const FLOAT_ACCELERATION = 0.1
/** It keeps this far from the hero, as long as others are there. */
const SHY_WITHIN = 380
const IDLE_STEPS = 80
const WINDUP_STEPS = 56
const STRIKE_STEPS = 18
const REST_STEPS = 70
const BOB_STEPS = 16

/** Where it wants to go now. */
const wishOf = (foe: Foe, isAlone: boolean, way: { x: number; y: number }) => {
  const bob = Math.sin(foe.moodSteps / BOB_STEPS) * 50
  // Without anybody to ring for, it comes down and sulks.
  if (isAlone) return { x: 0, y: way.y + bob }
  if (Math.hypot(way.x, way.y) < SHY_WITHIN) {
    return { x: way.x > 0 ? -SHY_WITHIN : SHY_WITHIN, y: bob }
  }
  return { x: foe.homeX - foe.x, y: foe.homeY - foe.y + bob }
}

/**
 * A little bell that rings for the others: each gets a ward that takes one blow.
 * Fell it first, or hit it while it swings to and fro, before it rings.
 */
export const dingle: FoeKind = {
  name: "Dingle",
  mark: "d",
  width: 62,
  height: 72,
  health: 14,
  weight: 0.7,
  touch: 8,
  flies: true,
  helps: true,
  gold: 14,
  // It needs somebody to ring for.
  goesWith: ["omnibus", "buttress", "candleback", "pewter"],
  act(foe, run) {
    const others = run.rooms[run.at].foes.filter((other) => other !== foe)
    const way = wayToHero(foe, run)
    const { x, y } = wishOf(foe, others.length === 0, way)
    switch (foe.mood) {
      case "idle":
        turnToHero(foe, run)
        flyBy(foe, x, y, FLOAT_SPEED, FLOAT_ACCELERATION)
        // Not all bells ring at once.
        if (foe.moodSteps > IDLE_STEPS && draw(run, 20) === 0) {
          setMood(foe, "windup")
        }
        break
      case "windup":
        flyBy(foe, 0, 0, FLOAT_SPEED, FLOAT_ACCELERATION)
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === 1) {
          run.events.push({ type: "ring", x: foe.x, y: foe.y - foe.height / 2 })
          for (const other of others) other.isWarded = true
        }
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        flyBy(foe, x, y, FLOAT_SPEED, FLOAT_ACCELERATION)
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
