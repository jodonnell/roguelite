import { type Direction, isLedgeAhead } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"
import { spitBall } from "./inkBall"

const WALK_SPEED = 2.6
const NOTICES = 15 * CELL
/** It wants the hero no nearer than this, and has to see the ball go by. */
const SHY_WITHIN = 4.5 * CELL
/** It spits no ball up or down to another floor. */
const LEVEL = 2.5 * CELL
const IDLE_STEPS = 64
/** It starts, pumps three times, and holds its ball up behind it. */
export const WINDUP_STEPS = 76
/** In this step of its strike its spout has whipped over, and the ball has left it. */
export const LETS_GO = 4
const STRIKE_STEPS = 12
export const REST_STEPS = 98
/** It sits on its behind by then. */
const SITS_BY = 12
/** With nobody near it hurries so far to each side of its place, and stops in between. */
const ROUND = 2 * CELL
const HURRIES_STEPS = 50
const STOPS_STEPS = 110
const WIDTH = 124
const HEIGHT = 160
/** From this step of its wind-up on, the ball at its spout is large enough to be hit. */
const HAS_BALL = 30
/** It bounces this often, and whoever hits it sends it back. */
const BALL = { damage: 12, bounces: 4, over: 78, up: 4.2, ahead: 26 }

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

/** Always in a hurry, and with nothing to do: to one side, a stop, and back again. */
const potter = (foe: Foe, run: Run) => {
  const round = HURRIES_STEPS + STOPS_STEPS
  if (foe.moodSteps % round < STOPS_STEPS) return
  const out = Math.floor(foe.moodSteps / round) % 2 ? -1 : 1
  const to = foe.homeX + out * ROUND
  if (Math.abs(to - foe.x) < WALK_SPEED) return
  const way = to > foe.x ? 1 : -1
  if (isBlocked(foe, run.rooms[run.at].grid, way)) return
  foe.facing = way
  foe.vx = way * WALK_SPEED
}

const wait = (foe: Foe, run: Run) => {
  const { x, y } = wayToHero(foe, run)
  const away = Math.abs(x)
  foe.vx = 0
  if (!foe.isGrounded) return
  if (away > NOTICES || Math.abs(y) > LEVEL) {
    // Who has been hurt has other worries.
    if (!foe.isNicked) potter(foe, run)
    return
  }
  turnToHero(foe, run)
  const back = foe.facing > 0 ? -1 : 1
  if (away < SHY_WITHIN && !isBlocked(foe, run.rooms[run.at].grid, back))
    foe.vx = back * WALK_SPEED
  if (foe.moodSteps > IDLE_STEPS) setMood(foe, "windup")
}

/** What sticks out of its body: from so far ahead to so far, and from so high to so high. */
type Out = readonly [from: number, to: number, low: number, high: number]
/** Its spout, as it stands. */
const STANDS: Out = [-92, 70, 50, 224]
/** And as it slides, or does what only a champion can. */
const SLIDES: Out = [-116, 94, 50, 206]
const SPOUT_UP: Out = [-108, 70, 50, 252]
const BALL_BEHIND: Out = [-194, 70, 60, 252]
const BALL_OVER: Out = [-130, 174, 140, 300]
const SPOUT_AHEAD: Out = [-118, 170, 40, 200]
const SITS: Out = [-114, 104, 0, 110]
const GETS_UP = REST_STEPS - 10

const partOf = (
  { x, y, facing, width }: Foe,
  [from, to, low, high]: Out,
  hurts = false,
): Part => {
  // A champion is larger, and so is all of it.
  const size = width / WIDTH
  const [left, right] = [x + facing * from * size, x + facing * to * size].sort(
    (a, b) => a - b,
  )
  return {
    box: { left, right, top: y - high * size, bottom: y - low * size },
    hurts,
  }
}

/** All of it can be hit where it is seen, and its spout hurts as it comes down. */
const partsOf = (foe: Foe): Part[] => {
  const { mood, moodSteps, attack } = foe
  if (attack) return [partOf(foe, SLIDES)]
  switch (mood) {
    case "windup":
      return [partOf(foe, moodSteps < HAS_BALL ? SPOUT_UP : BALL_BEHIND)]
    case "strike":
      return [
        moodSteps < LETS_GO
          ? partOf(foe, BALL_OVER)
          : partOf(foe, SPOUT_AHEAD, true),
      ]
    case "rest":
      if (moodSteps < SITS_BY) return [partOf(foe, SPOUT_AHEAD)]
      return [partOf(foe, moodSteps < GETS_UP ? SITS : STANDS)]
    case "idle":
      return [partOf(foe, STANDS)]
  }
}

/**
 * An oilcan with a long spout that flings a great ball of ink along the floor. Hit that,
 * and it goes back to where it came from. It slips when it is hit itself: send it into a
 * wall, and it is dented.
 */
export const slipsmith: FoeKind = {
  name: "Slipsmith",
  mark: "i",
  width: WIDTH,
  height: HEIGHT,
  health: 24,
  weight: 1,
  touch: 10,
  gold: 15,
  yields: 3,
  // Somebody to stand behind.
  goesWith: ["omnibus", "alphabite", "circumspect"],
  parts: partsOf,
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "dented" ? DENTED_SOFTNESS : 1,
  onHit(foe, run, direction) {
    // As it pumps and spits it has put its foot down.
    if (foe.mood === "windup" || foe.mood === "strike") return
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
        if (foe.moodSteps === LETS_GO) spitBall(foe, run, BALL)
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
