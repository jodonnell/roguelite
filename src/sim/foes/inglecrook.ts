import {
  type Body,
  type Box,
  boxOf,
  isLedgeAhead,
  moveBody,
  overlaps,
} from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const NOTICES = 10 * CELL
const NOTICES_ABOVE = 2.5 * CELL
/** From further away than this it comes nearer. */
const NEAR = 6 * CELL
const SHUFFLE_SPEED = 1.3
const IDLE_STEPS = 54
const WINDUP_STEPS = 48
const DRAW_STEPS = 130
/** Its draught needs so long to be at its strongest. */
const RISING_STEPS = 24
const REST_STEPS = 58
/** With its door slammed, or something stuck in its pipe, it needs longer. */
const COUGH_STEPS = 116
const COUGHING = ["slammed", "choked"]

/** The draught reaches so far ahead of it, and so high. */
export const REACH = 10 * CELL
export const DRAUGHT_HEIGHT = 3 * CELL
/** How fast it draws what weighs 1. The slowest hero is faster. */
const DRAWS = 4.4
/** From this weight on, nothing moves a foe. */
const TOO_HEAVY = 5
const SHOTS_SPEED = 11
const SHOTS_TURN = 0.16

/** Its mouth, before its body. */
const MOUTH = { reach: 26, from: 14, to: 74 }
const BURNS = 15
/** And so long it takes to draw it in again. */
const MOUTH_IN = 12

/** How strong the draught is, from 0 to 1. */
export const draughtOf = ({ mood, moodSteps }: Foe): number =>
  mood === "strike" ? Math.min(1, moodSteps / RISING_STEPS) : 0

const mouthOf = (foe: Foe): Box => {
  const { x, y, facing, width, mood, moodSteps } = foe
  const out = mood === "rest" ? Math.max(0, 1 - moodSteps / MOUTH_IN) : 1
  const [near, far] = [x, x + facing * (width / 2 + MOUTH.reach * out)]
  return {
    left: Math.min(near, far),
    right: Math.max(near, far),
    top: y - MOUTH.to,
    bottom: y - MOUTH.from,
  }
}

/** Whether something is in the draught: ahead, and with no wall before it. */
const isInDraught = (
  foe: Foe,
  grid: Grid,
  { x, y, height }: Pick<Body, "x" | "y" | "height">,
) => {
  const ahead = (x - foe.x) * foe.facing
  const middle = y - height / 2
  if (ahead <= 0 || ahead > REACH) return false
  if (middle > foe.y + CELL / 2 || middle < foe.y - DRAUGHT_HEIGHT) return false
  for (let far = 0; far < ahead; far += CELL / 2) {
    const at = foe.x + foe.facing * far
    if (isStoneAt(grid, at, foe.y - foe.height / 2)) return false
  }
  return true
}

/** Moves something aside by so much, whatever else it does in this step. */
const shift = (body: Body, grid: Grid, by: number, flies = false) => {
  const { vx, vy, wasX, wasY, isGrounded, tilt } = body
  Object.assign(body, { vx: by, vy: 0 })
  moveBody(body, grid, flies)
  Object.assign(body, { vx, vy, wasX, wasY, isGrounded, tilt })
}

/** Has a shot fly to its mouth. Nobody can swallow what lies on the floor. */
const lure = (foe: Foe, shot: Shot) => {
  const x = foe.x - shot.x
  const y = foe.y - (MOUTH.from + MOUTH.to) / 2 - (shot.y - shot.height / 2)
  const distance = Math.hypot(x, y) || 1
  shot.vx += ((x / distance) * SHOTS_SPEED - shot.vx) * SHOTS_TURN
  shot.vy += ((y / distance) * SHOTS_SPEED - shot.vy) * SHOTS_TURN
}

const isLoose = ({ isFriendly, isDown, waits, vx, vy }: Shot) =>
  !isFriendly && !isDown && !waits && (vx !== 0 || vy !== 0)

/** Something ends its meal: it coughs for a long while, and is soft. */
const cough = (foe: Foe, run: Run, what: "slammed" | "choked") => {
  foe.attack = what
  setMood(foe, "rest")
  const x = foe.x + (foe.facing * foe.width) / 2
  const y = foe.y - foe.height / 2
  run.events.push({ type: "antic", foe: "inglecrook", what, x, y })
}

/** Draws in all that is loose. Tells whether it has got the hero. */
const inhale = (foe: Foe, run: Run): boolean => {
  const { grid, foes, loot } = run.rooms[run.at]
  const { hero } = run
  const pull = -foe.facing * DRAWS * draughtOf(foe)
  const mouth = mouthOf(foe)
  // Nothing holds up a dash.
  const isFree = hero.move !== "dash" && hero.move !== "hurt"
  if (
    isFree &&
    isInDraught(foe, grid, hero) &&
    !overlaps(boxOf(hero), boxOf(foe))
  )
    shift(hero, grid, pull)
  for (const other of foes) {
    const { weight, isBoss, flies } = kindOf(other.kind)
    if (other === foe || isBoss || other.bond || weight >= TOO_HEAVY) continue
    if (isInDraught(foe, grid, other) && !overlaps(boxOf(other), boxOf(foe)))
      shift(other, grid, pull / Math.max(1, weight), flies)
  }
  for (const thing of loot) {
    if (!thing.isTaken && isInDraught(foe, grid, thing))
      shift(thing, grid, pull)
  }
  for (const shot of run.shots) {
    if (!isLoose(shot) || !isInDraught(foe, grid, shot)) continue
    lure(foe, shot)
    if (!overlaps(boxOf(shot), mouth)) continue
    run.shots = run.shots.filter((other) => other !== shot)
    cough(foe, run, "choked")
    return false
  }
  return hero.safeSteps === 0 && overlaps(boxOf(hero), mouth)
}

/**
 * An old stove with a crooked pipe. It opens its door and draws in the whole kitchen:
 * heroes, foes, coins and whatever flies. Run from it, get behind it, let it choke on
 * what others throw, or go along and slam its door.
 */
export const inglecrook: FoeKind = {
  name: "Inglecrook",
  mark: "I",
  width: 84,
  height: 118,
  health: 44,
  // It is cast iron: no blow moves it, or stops it.
  weight: 5,
  touch: BURNS,
  gold: 14,
  // One that throws what it chokes on, and one that is light.
  goesWith: ["sloshpot", "biter"],
  bestWith: ["sloshpot"],
  isHarmless: ({ mood }) => mood === "rest",
  softness: ({ mood, attack }) =>
    mood === "rest" && COUGHING.includes(attack) ? 2 : 1,
  parts: (foe) =>
    foe.mood === "strike" || (foe.mood === "rest" && foe.moodSteps < MOUTH_IN)
      ? [{ box: mouthOf(foe), hurts: foe.mood === "strike" }]
      : [],
  tramples: (foe) =>
    foe.mood === "strike" ? { box: mouthOf(foe), damage: BURNS } : null,
  feels(foe, run, { direction }) {
    if (foe.mood === "strike" && direction !== foe.facing)
      cough(foe, run, "slammed")
  },
  act(foe, run) {
    foe.vx = 0
    switch (foe.mood) {
      case "idle": {
        foe.attack = ""
        const { x, y } = wayToHero(foe, run)
        if (Math.abs(x) > NOTICES || Math.abs(y) > NOTICES_ABOVE) break
        turnToHero(foe, run)
        const { grid } = run.rooms[run.at]
        if (Math.abs(x) > NEAR && !isLedgeAhead(foe, grid, foe.facing))
          foe.vx = foe.facing * SHUFFLE_SPEED
        if (foe.moodSteps > IDLE_STEPS && foe.isGrounded) setMood(foe, "windup")
        break
      }
      case "windup":
        foe.turns = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        // It has bitten in the step before, and that is enough.
        if (foe.turns > 0 || foe.moodSteps >= DRAW_STEPS) setMood(foe, "rest")
        else if (inhale(foe, run)) foe.turns = 1
        break
      case "rest": {
        const steps = COUGHING.includes(foe.attack) ? COUGH_STEPS : REST_STEPS
        if (foe.moodSteps >= steps) setMood(foe, "idle")
        break
      }
    }
  },
}
