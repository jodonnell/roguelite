import { type Direction, isLedgeAhead } from "@/src/sim/body"
import { foes } from "./index"
import { CELL, type Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"
import { OIL_STEPS } from "./oil"

const WALK_SPEED = 3.2
const NOTICES = 22 * CELL
/** It wants the hero no nearer than this, as long as there is a friend. */
const SHY_WITHIN = 6 * CELL
const OILS_WITHIN = 9 * CELL
const IDLE_STEPS = 70
/** It hardly waits for its first, or it would fall before that. */
const FIRST_STEPS = 20
const REST_STEPS = 64
/** For each of its two attacks. */
const WINDUP_STEPS: Readonly<Record<string, number>> = { oil: 46, squirt: 36 }
/** For how long the oil is in the air. */
export const FLIGHT_STEPS = 18
const SQUIRT_STEPS = 16
const SQUIRTS_FROM = 2.6 * CELL
/** How far it squirts, from its middle, and how high above the floor. */
const SQUIRT_REACH = 3 * CELL
const SQUIRT_OVER = 34
const SQUIRT_HEIGHT = 34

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

/** The nearest friend that could do with some oil. */
const friendOf = (foe: Foe, run: Run): Foe | null => {
  const wayTo = ({ x, y }: Foe) => Math.hypot(x - foe.x, y - foe.y)
  const [nearest] = run.rooms[run.at].foes
    .filter((other) => {
      const { flies, isBoss }: FoeKind = foes[other.kind]
      return other.kind !== "slipsmith" && !flies && !isBoss
    })
    .filter((other) => other.oilSteps === 0 && wayTo(other) < OILS_WITHIN)
    .sort((a, b) => wayTo(a) - wayTo(b))
  return nearest ?? null
}

const isAlone = (foe: Foe, run: Run) =>
  run.rooms[run.at].foes.every(({ kind }) => kind === foe.kind)

const walk = (foe: Foe, grid: Grid, way: Direction) => {
  foe.vx = isLedgeAhead(foe, grid, way) ? 0 : way * WALK_SPEED
}

const lookAt = (foe: Foe, { x, y, height }: Foe) => {
  foe.aimX = x
  foe.aimY = y - height / 2
  if (x !== foe.x) foe.facing = x < foe.x ? -1 : 1
}

const wait = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const { x, y } = wayToHero(foe, run)
  const away = Math.abs(x)
  const isNear = away < NOTICES && Math.abs(y) < 4 * CELL
  turnToHero(foe, run)
  foe.vx = 0
  if (isAlone(foe, run)) {
    if (isNear && away > SQUIRTS_FROM * 0.8) walk(foe, grid, foe.facing)
  } else if (isNear && away < SHY_WITHIN) {
    walk(foe, grid, foe.facing > 0 ? -1 : 1)
  }
  const waits = foe.strikes === 0 ? FIRST_STEPS : IDLE_STEPS
  if (foe.moodSteps <= waits || !foe.isGrounded) return
  const friend = isNear ? friendOf(foe, run) : null
  if (friend) {
    foe.attack = "oil"
    lookAt(foe, friend)
    setMood(foe, "windup")
  } else if (away < SQUIRTS_FROM && Math.abs(y) < CELL) {
    foe.attack = "squirt"
    setMood(foe, "windup")
  }
}

/**
 * An oilcan that keeps the others going. Who is oiled hardly rests, until it slips.
 * Break it off, or fell it: then all that are oiled slip at once. It
 * slips itself when it is hit: send it into a wall.
 */
export const slipsmith: FoeKind = {
  name: "Slipsmith",
  mark: "i",
  width: 72,
  height: 84,
  health: 22,
  weight: 1,
  touch: 10,
  gold: 15,
  // Those whose rest is when they can be hit.
  goesWith: ["candleback", "buttress", "omnibus", "puddlewick"],
  bestWith: ["puddlewick"],
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "dented" ? DENTED_SOFTNESS : 1,
  onHit(foe, run, direction) {
    const { x, y } = foe
    run.events.push({ type: "antic", foe: "slipsmith", what: "skids", x, y })
    foe.attack = "skid"
    foe.aimX = direction
  },
  isHarmless: ({ mood }) => mood === "rest",
  parts: ({ mood, attack, moodSteps, x, y, facing }) => {
    if (mood !== "strike" || attack !== "squirt") return []
    const reach = SQUIRT_REACH * Math.min(1, moodSteps / 5)
    return [
      {
        box: {
          left: facing > 0 ? x : x - reach,
          right: facing > 0 ? x + reach : x,
          top: y - SQUIRT_OVER - SQUIRT_HEIGHT,
          bottom: y - SQUIRT_OVER,
        },
        hurts: true,
        isHard: true,
      },
    ]
  },
  act(foe, run) {
    if (foe.attack === "skid") {
      skid(foe, run)
      return
    }
    if (foe.mood !== "idle" && foe.isGrounded) foe.vx = 0
    const friend =
      foe.attack === "oil" && foe.mood !== "rest" ? friendOf(foe, run) : null
    switch (foe.mood) {
      case "idle":
        wait(foe, run)
        break
      case "windup":
        if (friend) lookAt(foe, friend)
        if (foe.moodSteps >= WINDUP_STEPS[foe.attack]) setMood(foe, "strike")
        break
      case "strike":
        if (foe.attack === "squirt") {
          if (foe.moodSteps >= SQUIRT_STEPS) setMood(foe, "rest")
          break
        }
        if (friend) lookAt(foe, friend)
        if (foe.moodSteps < FLIGHT_STEPS) break
        if (friend) {
          friend.oilSteps = OIL_STEPS
          run.events.push({ type: "oiled", x: foe.aimX, y: foe.aimY })
        }
        setMood(foe, "rest")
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
