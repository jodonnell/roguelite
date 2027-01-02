import {
  type Body,
  type Box,
  boxOf,
  isLedgeAhead,
  moveBody,
  overlaps,
} from "@/src/sim/body"
import { CELL, ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import { type Shot, takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const NOTICES = 10 * CELL
const NOTICES_ABOVE = 2.5 * CELL
/** From further away than this it comes nearer. */
const NEAR = 6 * CELL
const SHUFFLE_SPEED = 0.9
const IDLE_STEPS = 54
/** Who is further away than that sees it come for so long first. */
const WALKS_FOR = 150
/** It starts for so long, then blows itself flat, and stretches from here on. */
export const FLATTENS = 9
export const STRETCHES = 34
/** So long before it opens, always, its latch clicks. */
const LAST_SIGN = 12
const WINDUP_STEPS = 78
export const UNLATCHES = WINDUP_STEPS - LAST_SIGN
const DRAW_STEPS = 130
/** Its draught needs so long to be at its strongest. */
const RISING_STEPS = 24
const REST_STEPS = 58
/** With its door slammed, or something stuck in its pipe, it needs longer. */
const COUGH_STEPS = 116
const COUGHING = ["slammed", "choked"]

/** The draught reaches so far ahead of it, and so high. */
export const REACH = 10 * CELL
export const DRAUGHT_HEIGHT = 3.5 * CELL
/** How fast it draws what weighs 1. The slowest hero is faster. */
const DRAWS = 4.4
/** From this weight on, nothing moves a foe. */
const TOO_HEAVY = 5
const SHOTS_SPEED = 11
const SHOTS_TURN = 0.16

const WIDTH = 246
const HEIGHT = 326
/** To make room, it stretches so much higher than it stands, and leans back as it does. */
const STRETCHED = { up: 156, back: 48 }
/** It spreads a little, however it winds up. */
const SPREADS = 20
const COMES_DOWN = 9
/** What it draws in fills it, until it is higher by this part of that. */
const FILLS = 0.22

/** Its mouth, before its body. */
const MOUTH = { reach: 46, from: 12, to: 142 }
const BURNS = 15
/** Worn out, it lets that hang for so long, and takes so long to draw it in. */
export const HANGS = 42
const MOUTH_IN = 12

/** How strong the draught is, from 0 to 1. */
export const draughtOf = ({ mood, moodSteps }: Foe): number =>
  mood === "strike" ? Math.min(1, moodSteps / RISING_STEPS) : 0

const mouthOf = (foe: Foe): Box => {
  const { x, y, facing, width, mood, moodSteps, attack } = foe
  const since = moodSteps - (attack === "" ? HANGS : 0)
  const out =
    mood === "rest" ? Math.min(1, Math.max(0, 1 - since / MOUTH_IN)) : 1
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

/** How far it has stretched, from 0 to 1. */
const stretchOf = ({ mood, moodSteps }: Foe): number => {
  if (mood === "windup")
    return Math.min(1, Math.max(0, moodSteps - STRETCHES) / 5)
  if (mood !== "strike") return 0
  const filled = FILLS * Math.min(1, moodSteps / DRAW_STEPS)
  return Math.max(filled, 1 - moodSteps / COMES_DOWN)
}

/** It can be hit up there too. */
const stretchedOf = ({ x, y, facing }: Foe, part: number): Box => {
  const behind = x - facing * (WIDTH / 2 + SPREADS + STRETCHED.back * part)
  const ahead = x + facing * (WIDTH / 2 + SPREADS)
  return {
    left: Math.min(behind, ahead),
    right: Math.max(behind, ahead),
    top: y - HEIGHT - STRETCHED.up * part,
    bottom: y - HEIGHT / 4,
  }
}

/** There is to be air over it for who jumps at it, and for itself to stretch. */
const AIR = 8.5 * CELL
const fits = (grid: Grid, x: number, y: number) =>
  y - ceilingAbove(grid, x, y - CELL) >= AIR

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
    takeAway(run, shot)
    cough(foe, run, "choked")
    return false
  }
  return hero.safeSteps === 0 && overlaps(boxOf(hero), mouth)
}

/**
 * An old stove that fills a doorway, and hardly moves. It blows itself flat, stretches to make
 * room, and then its door bursts open and it draws in the
 * whole kitchen: heroes, foes, coins and whatever flies. Hit it as soon as it is open, and
 * the door slams in its face. Or let it choke on what others throw.
 */
export const inglecrook: FoeKind = {
  name: "Inglecrook",
  mark: "I",
  width: WIDTH,
  height: HEIGHT,
  health: 62,
  fits,
  // It is cast iron: no blow moves it, or stops it.
  weight: 5,
  touch: BURNS,
  gold: 14,
  // One that throws what it chokes on, and one that is light.
  goesWith: ["sloshpot", "yolkel"],
  bestWith: ["sloshpot"],
  softness: ({ mood, attack }) =>
    mood === "rest" && COUGHING.includes(attack) ? 2 : 1,
  parts(foe) {
    const { mood } = foe
    const stretch = stretchOf(foe)
    const hurts = mood === "strike"
    return [
      ...(hurts || mood === "rest" ? [{ box: mouthOf(foe), hurts }] : []),
      ...(mood === "windup" || stretch > 0
        ? [{ box: stretchedOf(foe, stretch), hurts: false }]
        : []),
    ]
  },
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
        const walks = Math.abs(x) > NEAR && !isLedgeAhead(foe, grid, foe.facing)
        if (walks) foe.vx = foe.facing * SHUFFLE_SPEED
        const waits = walks ? WALKS_FOR : IDLE_STEPS
        if (foe.moodSteps > waits && foe.isGrounded) setMood(foe, "windup")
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
