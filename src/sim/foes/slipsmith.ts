import { type Direction, isLedgeAhead } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"
import { spitBall } from "./inkBall"

const WALK_SPEED = 2.6
const NOTICES = 15 * CELL
/** It wants the hero no nearer than this, and has to see the ball go by. */
const SHY_WITHIN = 4.5 * CELL
/** It spits no ball up or down to another floor. */
const LEVEL = 2.5 * CELL
const IDLE_STEPS = 64
const WINDUP_STEPS = 50
const STRIKE_STEPS = 18
const REST_STEPS = 70
/** It bounces this often, and whoever hits it sends it back. */
const BALL = { damage: 12, bounces: 4 }

/** A blow sends it off on its own oil, this fast, and it hardly gets slower. */
const SKID_SPEED = 12
const SKID_BRAKING = 0.975
const SKID_STEPS = 84
/** Into a wall, and it is dented: it sits there, and each blow counts for more. */
const DENTED_STEPS = 120
const DENTED_SOFTNESS = 1.6

/** Slides on until it comes to rest, or to a wall. */
const skid = (foe: Foe, run: Run) => {
  if (foe.mood !== "rest") {
    setMood(foe, "rest")
    foe.vx = foe.aimX * SKID_SPEED
  } else if (foe.hitWall) {
    foe.attack = "dented"
    foe.vx = 0
    const x = foe.x + (foe.aimX * foe.width) / 2
    run.events.push({ type: "bonk", x, y: foe.y - foe.height / 2 })
    setMood(foe, "rest")
  } else foe.vx *= SKID_BRAKING
  if (foe.attack === "dented" || foe.moodSteps < SKID_STEPS) return
  foe.attack = ""
  setMood(foe, "idle")
}

const isBlocked = (foe: Foe, grid: Grid, way: Direction) =>
  isLedgeAhead(foe, grid, way) ||
  isStoneAt(grid, foe.x + way * foe.width, foe.y - foe.height / 2)

const wait = (foe: Foe, run: Run) => {
  const { x, y } = wayToHero(foe, run)
  const away = Math.abs(x)
  turnToHero(foe, run)
  foe.vx = 0
  if (!foe.isGrounded || away > NOTICES || Math.abs(y) > LEVEL) return
  const back = foe.facing > 0 ? -1 : 1
  if (away < SHY_WITHIN && !isBlocked(foe, run.rooms[run.at].grid, back))
    foe.vx = back * WALK_SPEED
  if (foe.moodSteps > IDLE_STEPS) setMood(foe, "windup")
}

/**
 * An oilcan with a long spout that spits a great ball of ink along the floor. Hit that,
 * and it goes back to where it came from. It slips when it is hit itself: send it into a
 * wall, and it is dented.
 */
export const slipsmith: FoeKind = {
  name: "Slipsmith",
  mark: "i",
  width: 92,
  height: 110,
  health: 24,
  weight: 1,
  touch: 10,
  gold: 15,
  // Somebody to stand behind.
  goesWith: ["omnibus", "alphabite", "circumspect"],
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "dented" ? DENTED_SOFTNESS : 1,
  onHit(foe, run, direction) {
    const { x, y } = foe
    run.events.push({ type: "antic", foe: "slipsmith", what: "skids", x, y })
    foe.attack = "skid"
    foe.aimX = direction
  },
  act(foe, run) {
    if (foe.attack === "skid") {
      skid(foe, run)
      return
    }
    if (foe.mood !== "idle" && foe.isGrounded) foe.vx = 0
    switch (foe.mood) {
      case "idle":
        // A blow may have taken it out of its dent.
        foe.attack = ""
        wait(foe, run)
        break
      case "windup":
        turnToHero(foe, run)
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === 1) spitBall(foe, run, BALL)
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (
          foe.moodSteps < (foe.attack === "dented" ? DENTED_STEPS : REST_STEPS)
        )
          break
        foe.attack = ""
        setMood(foe, "idle")
        break
    }
  },
}
