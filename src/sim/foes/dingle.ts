import { sinOf } from "@/src/sim/angles"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { blowGusts } from "./gusts"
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

/** With nobody left to ring for, it hangs itself over the hero, and drops. */
const DROP = "drop"
const HUNT_SPEED = 5.4
/** So much air is between it and the head of the hero, and at least so much. */
const HANGS_OVER = 2.6 * CELL
const LEAST_OVER = 20
const IS_OVER = 22
const DROP_IDLE = 46
const DROP_WINDUP = 40
const DROP_SPEED = 17
/** If it finds no floor. */
const DROP_STEPS = 70
/** It sits on the floor for so long, and each blow counts for more. */
const SITS_FOR = 104
const SITTING_SOFTNESS = 1.6
const GUST = { damage: 8, lasts: 13 }

/** Whether nobody is left who can do harm: two bells have no use for each other. */
const isAlone = (foe: Foe, run: Run) =>
  run.rooms[run.at].foes.every(
    (other) => other === foe || !!kindOf(other.kind).helps,
  )

const drop = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  switch (foe.mood) {
    case "windup":
      foe.vx *= 0.8
      // It draws itself up before it lets go.
      foe.vy = -0.5
      if (foe.moodSteps < DROP_WINDUP) break
      foe.aimY = floorUnder(grid, run.hero.x, run.hero.y - 1) ?? run.hero.y
      setMood(foe, "strike")
      break
    case "strike": {
      foe.vx = 0
      const left = foe.aimY - foe.y
      foe.vy = Math.max(0, Math.min(DROP_SPEED, left))
      const isDown = left <= 0 || (foe.isGrounded && foe.moodSteps > 1)
      if (!isDown && foe.moodSteps < DROP_STEPS) break
      foe.vy = 0
      blowGusts(foe, run, GUST)
      setMood(foe, "rest")
      break
    }
    case "rest":
      foe.vx = 0
      foe.vy = 0
      if (foe.moodSteps < SITS_FOR) break
      foe.attack = ""
      setMood(foe, "idle")
      break
  }
}

/** Flies to where it can drop from. */
const hunt = (foe: Foe, run: Run) => {
  const { hero } = run
  const head = hero.y - hero.height
  const bob = sinOf(foe.moodSteps / BOB_STEPS) * 12
  turnToHero(foe, run)
  const [x, y] = [hero.x - foe.x, head - HANGS_OVER + bob - foe.y]
  flyBy(foe, x * 3, y * 3, HUNT_SPEED, FLOAT_ACCELERATION)
  const isOver = Math.abs(x) < IS_OVER && foe.y < head - LEAST_OVER
  if (!isOver || foe.moodSteps < DROP_IDLE) return
  foe.attack = DROP
  setMood(foe, "windup")
}

/** Where it wants to go now. */
const wishOf = (foe: Foe, way: { x: number; y: number }) => {
  const bob = sinOf(foe.moodSteps / BOB_STEPS) * 50
  if (Math.hypot(way.x, way.y) < SHY_WITHIN) {
    return { x: way.x > 0 ? -SHY_WITHIN : SHY_WITHIN, y: bob }
  }
  return { x: foe.homeX - foe.x, y: foe.homeY - foe.y + bob }
}

/**
 * A little bell that rings for the others: each gets a ward that takes one blow.
 * Fell it first, or hit it while it swings to and fro, before it rings. The last one
 * left drops on heroes: step well aside, and it sits there.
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
  isHarmless: ({ mood, attack }) => mood === "rest" && attack === DROP,
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === DROP ? SITTING_SOFTNESS : 1,
  act(foe, run) {
    if (foe.attack === DROP && foe.mood !== "idle") {
      drop(foe, run)
      return
    }
    foe.attack = ""
    if (foe.mood === "idle" && isAlone(foe, run)) {
      hunt(foe, run)
      return
    }
    const others = run.rooms[run.at].foes.filter((other) => other !== foe)
    const way = wayToHero(foe, run)
    const { x, y } = wishOf(foe, way)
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
