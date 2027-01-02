import {
  type Body,
  createBody,
  type Direction,
  dropThrough,
  isClear,
  moveBody,
} from "./body"
import type { GameEvent } from "./events"
import { CELL, cellAt, type Grid } from "./grid"
import { hasteOf } from "./haste"
import type { KnackState } from "./heroes/knacks"
import { allStyles } from "./heroes/styles"
import type { Attack, Moving } from "./heroes/styles/style"
import { type Input, NO_INPUT, UP_HEARS_STEPS, UP_WAIT_STEPS } from "./input"
import type { Stats } from "./stats"
import { callBack } from "./callBack"
import type { Thrown } from "./thrown"
import { beginCraft, layCraft, towByCraft } from "./craft"
import type { Craft } from "./weapons/ways"

/*
 * How the hero moves. Speeds are in pixels per step, and times in steps.
 */

/** The body is narrower than the picture, so that near misses miss. */
const HERO_WIDTH = 56
const HERO_HEIGHT = 126

const GROUND_ACCELERATION = 1.7
const GROUND_BRAKING = 2.2
const AIR_ACCELERATION = 1.2
const AIR_BRAKING = 0.7

/** A jump in the air, as a part of one from the ground. */
export const AIR_JUMP = 18.5 / 21
export const RISE_GRAVITY = 1
const FALL_GRAVITY = 1.35
/** At the top of a held jump, gravity is weaker: there is time to aim. */
const APEX_SPEED = 2.5
const APEX_GRAVITY = 0.5
/** What is left of the speed upwards when the jump key is let go. */
const JUMP_CUT = 0.42

/** For how long a jump still works after running off a ledge. */
export const COYOTE_STEPS = 6
/** For how long a press waits until it can be done. */
export const JUMP_WAIT_STEPS = 8
const ATTACK_WAIT_STEPS = 10
const DASH_WAIT_STEPS = 6
const SPELL_WAIT_STEPS = 10
const CONJURE_WAIT_STEPS = 10
/** Of two keys that are meant together, the second may come so much later. */
export const LATE_STEPS = 3
/** Down may be let go again for so long before the jump that it is meant for. */
const LOW_WAIT_STEPS = 4
/** So much later it still makes a drop of a jump, which has hardly begun. */
const DROP_LATE_STEPS = 2
/** Who has turned no longer ago than this has meant the next blow for there. */
const MEANT_WAY_STEPS = 12

/** What is left of the running speed while the sword is out, on the ground. */
const SWING_SPEED = 0.35
const RECOVERY_SPEED = 0.65

const PLUNGE_WINDUP = 5
export const PLUNGE_SPEED = 27
/** What is left of the running speed in a plunge, to aim it with. */
const PLUNGE_STEERING = 0.6
/** After a bounce, nothing hurts the hero for this long. */
const BOUNCE_SAFE_STEPS = 12

/** For how long a hit hero is thrown back, and does nothing else. */
export const HURT_STEPS = 16

/** How fast it slides down a wall that it clings to. */
const SLIDE_SPEED = 2.4
/** How fast it runs up one, if it can. */
const WALL_RUN_SPEED = 10
const HOP_UP_SPEED = 19
const HOP_ASIDE_SPEED = 11
/** After a hop from a wall it can't turn back to it for so long. */
const HOP_STEPS = 9

/** In "knack" its knack moves it, and it does nothing else. */
type Move = "free" | "swing" | "plunge" | "dash" | "hurt" | "knack"

export type Hero = Body & {
  facing: Direction
  /** The side that it keeps facing whichever way it goes, or 0. */
  guard: Direction | 0
  health: number
  /** Steps for which nothing can hurt it. */
  safeSteps: number
  /** For so long nothing that belongs to the castle hurts it again: see `hurtHero`. */
  letGoSteps: number
  /** Moths that still fly with it in this room. */
  moths: number
  /** How often it can still get up again. */
  eggs: number
  /** What a hit has set loose, and comes when all moves again. */
  owed: readonly "shell"[]
  /** A hit has got through to it that it has yet to answer. */
  isStung: boolean
  /** For how many steps it has stood still, if that does anything for it. */
  calmSteps: number
  /** Steps for which its hits are harder, as it was calm before them. */
  meantSteps: number
  /** For how many steps no more fireflies get out by themselves. */
  strayRest: number
  /** What it is doing, and for how many steps. */
  move: Move
  moveSteps: number
  /** The buttons of the last step, to tell a press from a hold. */
  held: Input
  /** The side that a mouse asks it to strike to, or 0. */
  aim: Direction | 0
  /** Steps for which a press is still waiting to be done. */
  jumpWait: number
  attackWait: number
  /** Up was held with the press that still waits. */
  waitsForHigh: boolean
  /** Down was held with the press for a blow, or for a jump, that still waits. */
  waitsForLow: boolean
  waitsToDrop: boolean
  /** Steps for which down still counts after it was let go. */
  lowWait: number
  /** For how many steps it has held the way that it holds now, if any. */
  waySteps: number
  /** A way that is pressed a little late still turns this blow or dash. */
  turnsLate: boolean
  /** From how high it has jumped off a floor, and how many steps ago. */
  jumpedFrom: number
  jumpedSteps: number
  dashWait: number
  spellWait: number
  conjureWait: number
  takeWait: number
  /** For how many steps up has been held, and for nothing but to look and to take. */
  lookSteps: number
  /** Up has been used for a blow, until it is let go. */
  isUpSpent: boolean
  /** Steps in which it can still jump as if it stood. */
  coyote: number
  /** The side of the wall that it clings to, or 0. */
  cling: Direction | 0
  /** For how many steps it can still run up a wall, until it has a floor again. */
  wallSteps: number
  /** Steps in which it flies off from a wall, wherever it wants to go. */
  hopSteps: number
  /** How much of its haste it has, from 0 to 1, and for how long it ran: see `haste.ts`. */
  haste: number
  ranFor: number
  /** It rises by a jump that letting go of the key cuts short. */
  isJumping: boolean
  airJumps: number
  dashes: number
  dashRest: number
  /** How many dashes there were since it last had rested from one. */
  dashesInRow: number
  /** The way that was held as it began to dash, or 0. */
  dashWay: Direction | 0
  spellRest: number
  /** For how many steps it is still seen to cast a spell that it has found. */
  conjuring: number
  /** How many times it has swung. */
  swings: number
  /** What this swing or plunge does otherwise than its stats say, if anything. */
  blow: Readonly<Partial<Stats>> | null
  /** How many blows in a row it has struck, if it counts them, and for how long. */
  chain: number
  chainLeft: number
  /** This swing goes up, and not ahead. */
  isHigh: boolean
  /** The tip has hit in this swing, so that it needs no long rest. */
  isQuick: boolean
  /** For how many steps it has held this swing back. */
  charge: number
  /** How many hits in a row it has had, and for how long they still count. */
  streak: number
  streakLeft: number
  /** By how many hits its ladle is filled, if it has one. */
  soup: number
  /** Its weapon, while that is on its way and not in its hand. */
  thrown: Thrown | null
  /** What its weapon keeps, if that has a way of its own. */
  craft: Craft | null
  /** What it has hit in this swing already, by number. */
  struck: number[]
  /** A plunge has just landed. */
  hasSlammed: boolean
  /** What its knack keeps, if it has one. */
  knack: KnackState | null
}

export const createHero = (
  x: number,
  y: number,
  stats: Stats,
  knack: KnackState | null = null,
): Hero => ({
  ...createBody(x, y, HERO_WIDTH, HERO_HEIGHT),
  facing: 1,
  guard: 0,
  health: stats.health,
  safeSteps: 0,
  letGoSteps: 0,
  moths: stats.moths,
  eggs: stats.eggs,
  owed: [],
  isStung: false,
  calmSteps: 0,
  meantSteps: 0,
  strayRest: 0,
  move: "free",
  moveSteps: 0,
  held: NO_INPUT,
  aim: 0,
  jumpWait: 0,
  attackWait: 0,
  waitsForHigh: false,
  waitsForLow: false,
  waitsToDrop: false,
  lowWait: 0,
  waySteps: 0,
  turnsLate: false,
  jumpedFrom: 0,
  jumpedSteps: 0,
  dashWait: 0,
  spellWait: 0,
  conjureWait: 0,
  takeWait: 0,
  lookSteps: 0,
  isUpSpent: false,
  coyote: 0,
  cling: 0,
  wallSteps: stats.wallRun,
  hopSteps: 0,
  haste: 0,
  ranFor: 0,
  isJumping: false,
  airJumps: stats.airJumps,
  dashes: stats.dashes,
  dashRest: 0,
  dashesInRow: 0,
  dashWay: 0,
  spellRest: 0,
  conjuring: 0,
  swings: 0,
  blow: null,
  chain: 0,
  chainLeft: 0,
  isHigh: false,
  isQuick: false,
  charge: 0,
  streak: 0,
  streakLeft: 0,
  soup: 0,
  thrown: null,
  craft: null,
  struck: [],
  hasSlammed: false,
  knack,
})

const countDown = (steps: number) => Math.max(0, steps - 1)

/** Up is for a blow now, and takes or opens nothing until it is pressed anew. */
const spendUp = (hero: Hero) => {
  hero.isUpSpent = true
  hero.takeWait = 0
  hero.lookSteps = 0
}

/** Whether up was pressed to take or open something, and not for a blow. */
export const wantsToTake = ({ takeWait }: Hero) =>
  takeWait > 0 && takeWait <= UP_WAIT_STEPS - UP_HEARS_STEPS

/** Whether it holds up, and not for a blow. */
export const looksUp = ({ lookSteps }: Hero) => lookSteps > UP_HEARS_STEPS

/** For how long it still does nothing else, if it does this now. */
const busyWith = (hero: Hero, move: Move, lasts: number) =>
  hero.move === move ? Math.max(0, lasts - hero.moveSteps) : 0

/** Notes what was pressed, so that it is done as soon as it can be. */
export const readInput = (hero: Hero, input: Input, stats: Stats) => {
  const isPressed = (key: keyof Input) => input[key] && !hero.held[key]
  const dashing = busyWith(hero, "dash", stats.dashSteps)
  // Who is hit wants away. A blow that waits for so long would only reward hammering.
  const thrown = busyWith(hero, "hurt", HURT_STEPS)
  if (input.down) hero.lowWait = LOW_WAIT_STEPS
  if (isPressed("jump")) {
    hero.jumpWait = JUMP_WAIT_STEPS + dashing
    hero.waitsToDrop = hero.lowWait > 0
  }
  if (isPressed("attack")) {
    hero.attackWait = ATTACK_WAIT_STEPS + dashing
    hero.waitsForHigh = false
    hero.waitsForLow = false
  }
  if (input.up) hero.waitsForHigh = true
  if (input.down) hero.waitsForLow = true
  if (isPressed("spell")) hero.spellWait = SPELL_WAIT_STEPS + dashing
  if (isPressed("conjure")) hero.conjureWait = CONJURE_WAIT_STEPS + dashing
  // Whoever hammers on the key is heard as soon as whoever presses it once.
  if (isPressed("up")) {
    const isHeard = hero.takeWait > 0
    const least = UP_WAIT_STEPS - (isHeard ? UP_HEARS_STEPS : 0)
    hero.takeWait = Math.max(hero.takeWait, least)
  }
  if (!input.up) hero.isUpSpent = false
  else if (input.attack || input.spell || input.conjure) spendUp(hero)
  hero.lookSteps = input.up && !hero.isUpSpent ? hero.lookSteps + 1 : 0
  if (isPressed("dash")) hero.dashWait = DASH_WAIT_STEPS + thrown
  const way = wayOf(hero)
  hero.held = input
  hero.waySteps = way === wayOf(hero) ? hero.waySteps + 1 : 0
}

export const startMove = (hero: Hero, move: Move) => {
  hero.move = move
  hero.moveSteps = 0
  hero.turnsLate = wayOf(hero) === 0 || hero.waySteps > MEANT_WAY_STEPS
}

/** How it attacks and dashes, if not as all do. */
export const attackOf = ({ ownAttack }: Stats) =>
  ownAttack ? allStyles()[ownAttack]?.attack : undefined
export const dashOf = ({ ownDash }: Stats) =>
  ownDash ? allStyles()[ownDash]?.dash : undefined

/**
 * Its stats as they are in the blow that it strikes just now. Asked of what came out of
 * this already they stay as they are, or the blow would undo what the weapon made of it.
 */
export const blowStats = (hero: Hero, stats: Stats): Stats => {
  const { move, blow, hasSlammed } = hero
  const isStriking = move === "swing" || move === "plunge" || hasSlammed
  if (!isStriking || stats.isLaid) return stats
  return layCraft(hero, blow ? { ...stats, ...blow } : stats)
}

/** What it gets back by standing, or by bouncing. */
export const refresh = (hero: Hero, stats: Stats) => {
  hero.airJumps = stats.airJumps
  hero.dashes = stats.dashes
  hero.wallSteps = stats.wallRun
}

/** Throws the hero up again from what its plunge has hit. */
export const bounce = (hero: Hero, stats: Stats, events: GameEvent[]) => {
  hero.vy = -stats.bounce
  hero.isJumping = false
  hero.safeSteps = Math.max(hero.safeSteps, BOUNCE_SAFE_STEPS)
  refresh(hero, stats)
  startMove(hero, "free")
  events.push({ type: "bounce", x: hero.x, y: hero.y })
}

const approach = (value: number, target: number, change: number) =>
  value < target
    ? Math.min(target, value + change)
    : Math.max(target, value - change)

const wayOf = ({ held }: Hero): Direction | 0 =>
  held.left === held.right ? 0 : held.right ? 1 : -1

const faceWay = (hero: Hero, way = hero.aim || wayOf(hero)) => {
  if (hero.cling !== 0) {
    hero.facing = hero.cling > 0 ? -1 : 1
    return
  }
  if (hero.guard !== 0) {
    hero.facing = hero.guard
    return
  }
  if (way !== 0) hero.facing = way
}

/** The way that has been pressed only now, a little after the blow or dash it is for. */
export const lateWay = (hero: Hero): Direction | 0 =>
  hero.turnsLate && hero.waySteps === 0 && hero.moveSteps <= LATE_STEPS
    ? wayOf(hero)
    : 0

const run = (hero: Hero, { airControl }: Stats, speed: number) => {
  if (hero.hopSteps > 0) return
  const way = wayOf(hero)
  const isSpeedingUp = way !== 0
  const change = hero.isGrounded
    ? isSpeedingUp
      ? GROUND_ACCELERATION
      : GROUND_BRAKING
    : isSpeedingUp
      ? AIR_ACCELERATION * airControl
      : AIR_BRAKING * airControl
  // Turning round brakes and speeds up at once, so that it isn't sluggish.
  const isTurning = isSpeedingUp && hero.vx * way < 0
  hero.vx = approach(
    hero.vx,
    way * speed,
    isTurning ? change + GROUND_BRAKING : change,
  )
}

/** Makes a drop of a jump that has just begun, as down came a little after it. */
const dropLate = (hero: Hero, grid: Grid) => {
  if (!hero.held.down || !hero.isJumping) return
  if (hero.jumpedSteps > DROP_LATE_STEPS) return
  const { y } = hero
  hero.y = hero.jumpedFrom
  hero.isGrounded = true
  if (isClear(hero, grid) && dropThrough(hero, grid)) {
    hero.vy = 0
    hero.isJumping = false
    return
  }
  hero.y = y
  hero.isGrounded = false
}

const jump = (
  hero: Hero,
  { jumpSpeed, wallRun }: Stats,
  grid: Grid,
  events: GameEvent[],
) => {
  if (hero.jumpWait === 0) return
  const { x, y } = hero
  const isLow = hero.held.down || hero.waitsToDrop
  if (hero.isGrounded && isLow && dropThrough(hero, grid)) {
    hero.jumpWait = 0
    hero.coyote = 0
    return
  }
  if (hero.isGrounded || hero.coyote > 0) {
    hero.vy = -jumpSpeed
    hero.jumpedFrom = y
    hero.jumpedSteps = 0
    events.push({ type: "jump", x, y })
  } else if (hero.cling !== 0) {
    hero.vx = -hero.cling * HOP_ASIDE_SPEED
    hero.vy = -HOP_UP_SPEED
    hero.hopSteps = HOP_STEPS
    hero.cling = 0
    hero.wallSteps = wallRun
    events.push({ type: "jump", x, y })
  } else if (hero.airJumps > 0) {
    hero.airJumps -= 1
    hero.vy = -jumpSpeed * AIR_JUMP
    events.push({ type: "airJump", x, y })
  } else return
  hero.jumpWait = 0
  hero.coyote = 0
  hero.isGrounded = false
  hero.isJumping = true
}

const cutJump = (hero: Hero) => {
  if (!hero.isJumping) return
  if (hero.vy >= 0) hero.isJumping = false
  else if (!hero.held.jump) {
    hero.vy *= JUMP_CUT
    hero.isJumping = false
  }
}

const applyGravity = (
  hero: Hero,
  { floatSpeed, fallSpeed, gravity }: Stats,
) => {
  const isAtApex =
    !hero.isGrounded && hero.held.jump && Math.abs(hero.vy) < APEX_SPEED
  const pull = isAtApex
    ? APEX_GRAVITY
    : hero.vy < 0
      ? RISE_GRAVITY
      : FALL_GRAVITY
  const falls = hero.held.jump ? (floatSpeed ?? fallSpeed) : fallSpeed
  const most = hero.cling === 0 ? falls : SLIDE_SPEED
  hero.vy = Math.min(most, hero.vy + pull * gravity)
}

/** Whether it can dash now: whoever has more than one needs no rest between them. */
export const canDash = (hero: Hero, stats: Stats): boolean =>
  hero.dashes > 0 &&
  (hero.dashRest === 0 ||
    (hero.dashesInRow < stats.dashes && hero.move !== "dash"))

/** Uses up one dash. Whatever is done with it needs so much more rest. */
export const spendDash = (hero: Hero, stats: Stats, more = 0) => {
  hero.dashWait = 0
  hero.dashes -= 1
  hero.dashesInRow += 1
  hero.dashRest = stats.dashRest + more
}

const tryDash = (hero: Hero, stats: Stats, events: GameEvent[]) => {
  if (hero.dashWait === 0 || !canDash(hero, stats)) return
  // Only blows go where a mouse is. It dashes where it runs.
  faceWay(hero, wayOf(hero))
  spendDash(hero, stats)
  hero.dashWay = wayOf(hero)
  hero.isJumping = false
  startMove(hero, "dash")
  events.push({ type: "dash", x: hero.x, y: hero.y, direction: hero.facing })
}

/** Which part of a swing the hero is in, if it swings at all. */
export const swingPhase = (
  hero: Hero,
  stats: Stats,
): "windup" | "active" | "recovery" | null => {
  const { move, moveSteps, isQuick } = hero
  if (move !== "swing") return null
  const { windup, active, recovery, tipRecovery } = blowStats(hero, stats)
  if (moveSteps < windup) return "windup"
  if (moveSteps < windup + active) return "active"
  const rest = isQuick ? (tipRecovery ?? recovery) : recovery
  return moveSteps < windup + active + rest ? "recovery" : null
}

/** Whether the blow is as strong as it gets by waiting. */
export const isCharged = (hero: Hero, stats: Stats) => {
  const { chargeSteps } = blowStats(hero, stats)
  return chargeSteps > 0 && hero.charge >= chargeSteps
}

/** Whether a swing waits before its first cut, as the key is held and that makes it stronger. */
export const isHeldBack = (hero: Hero, stats: Stats) => {
  const { windup, chargeSteps } = blowStats(hero, stats)
  return chargeSteps > 0 && hero.held.attack && hero.moveSteps === windup
}

/** Keeps a swing from its first cut while the key is held. */
const holdBack = (hero: Hero, stats: Stats, events: GameEvent[]) => {
  if (!isHeldBack(hero, stats)) return
  hero.moveSteps -= 1
  // It isn't late with the next blow for that.
  if (hero.chainLeft > 0) hero.chainLeft += 1
  if (isCharged(hero, stats)) return
  hero.charge += 1
  if (!isCharged(hero, stats)) return
  events.push({ type: "charged", x: hero.x, y: hero.y })
}

/** Goes down with the weapon first. The blow says what is other than its stats. */
export const startPlunge = (now: Moving, blow: Hero["blow"] = null) => {
  const { hero } = now
  faceWay(hero)
  beginCraft(now, true)
  hero.attackWait = 0
  hero.struck = []
  hero.blow = blow
  startMove(hero, "plunge")
}

/** Swings. The blow says what is other than its stats this time. */
export const startBlow = (now: Moving, blow: Hero["blow"] = null) => {
  const { hero, events } = now
  faceWay(hero)
  beginCraft(now, false)
  hero.isHigh = goesHigh(hero)
  if (hero.isHigh) spendUp(hero)
  hero.attackWait = 0
  hero.struck = []
  hero.blow = blow
  hero.swings += 1
  hero.isQuick = false
  hero.charge = 0
  startMove(hero, "swing")
  const { x, y } = hero
  events.push({ type: "swing", x, y, direction: hero.facing })
}

/** Whether a blow is asked for: by a press, or by holding on to what pecks. */
export const isAsked = ({ hero, stats }: Pick<Moving, "hero" | "stats">) =>
  hero.attackWait > 0 || (stats.repeats && hero.held.attack)

/** Whether a blow would go up: up is held, or was with the press for it. */
export const goesHigh = ({ held, attackWait, waitsForHigh }: Hero) =>
  held.up || (attackWait > 0 && waitsForHigh)

/** Whether a blow would go down. What springs only goes up instead in the air. */
export const goesDown = ({ hero, stats }: Pick<Moving, "hero" | "stats">) =>
  !hero.isGrounded &&
  (hero.held.down ||
    (hero.attackWait > 0 && hero.waitsForLow) ||
    (stats.vault > 0 && !goesHigh(hero)))

const PLAIN: Attack = {
  press(now) {
    if (!isAsked(now) || now.hero.move !== "free") return
    if (goesDown(now)) startPlunge(now)
    else startBlow(now)
  },
}

/** Whatever this hero does with the attack key, as long as there is something in its hand. */
export const tryAttack = (now: Moving) => {
  const { hero, stats } = now
  const { press, needsNoWeapon } = attackOf(stats) ?? PLAIN
  if (hero.thrown && hero.move === "free" && !goesDown(now)) {
    if (hero.attackWait > 0) callBack(hero.thrown)
    if (!needsNoWeapon) {
      if (hero.attackWait === 0) return
      faceWay(hero)
      hero.attackWait = 0
      hero.struck = []
      return
    }
  }
  press(now)
}

/** Whether the swing begins to cut again just now. */
const isNextCut = ({ moveSteps }: Hero, { windup, active, cuts }: Stats) => {
  const cutSteps = Math.ceil(active / cuts)
  const steps = moveSteps - windup
  return steps > 0 && steps < active && steps % cutSteps === 0
}

/** Throws the hero up from the ground, by the weapon that it stands on. */
const vault = (hero: Hero, stats: Stats) => {
  hero.vy = -stats.vault
  hero.isGrounded = false
  hero.isJumping = false
  hero.coyote = 0
}

/** A swing on the ground takes the hero a little forward. */
const lunge = (hero: Hero, { lunge: speed }: Stats) => {
  if (!hero.isGrounded || hero.isHigh) return
  hero.vx = hero.facing * Math.max(speed, hero.vx * hero.facing)
}

/** Whether it goes down in a plunge, and hits what is under it. */
export const isPlunging = ({ move, moveSteps }: Hero): boolean =>
  move === "plunge" && moveSteps > PLUNGE_WINDUP

const dash = (now: Moving) => {
  const { hero, stats } = now
  const own = dashOf(stats)
  const way = lateWay(hero)
  if (way !== 0 && !own?.isSteered) {
    faceWay(hero, way)
    hero.dashWay = way
    hero.vx = Math.abs(hero.vx) * way
  }
  if (own) {
    own.step(now)
    return
  }
  hero.vx = hero.facing * stats.dashSpeed
  hero.vy = 0
  if (hero.moveSteps < stats.dashSteps) return
  startMove(hero, "free")
  hero.vx = hero.facing * stats.speed
}

const MOVES: Record<Exclude<Move, "knack">, (now: Moving) => void> = {
  dash,
  hurt({ hero }) {
    if (hero.moveSteps >= HURT_STEPS) startMove(hero, "free")
  },
  swing(now) {
    const { hero, grid, events } = now
    attackOf(now.stats)?.during?.(now)
    // It may have made something else of it.
    if (hero.move !== "swing") return
    const stats = blowStats(hero, now.stats)
    holdBack(hero, stats, events)
    const phase = swingPhase(hero, stats)
    // The two keys may come one a little after the other.
    const isDrawn = phase === "windup" && !attackOf(stats)?.aims
    if (isDrawn && hero.held.up) {
      hero.isHigh = true
      spendUp(hero)
    }
    if (isDrawn && hero.aim === 0 && lateWay(hero) !== 0) faceWay(hero)
    // Had down come with the press, it would have been a plunge.
    const isLow = hero.held.down && !hero.isGrounded
    if (isDrawn && isLow && hero.moveSteps <= LATE_STEPS && !hero.isHigh) {
      startMove(hero, "free")
      hero.attackWait = 1
      tryAttack(now)
      return
    }
    const slow = phase === "recovery" ? RECOVERY_SPEED : SWING_SPEED
    run(hero, stats, hero.isGrounded ? stats.speed * slow : stats.speed)
    if (hero.moveSteps === stats.windup) {
      lunge(hero, stats)
      if (stats.vault > 0 && hero.isGrounded && !hero.isHigh) vault(hero, stats)
    }
    if (isNextCut(hero, stats)) hero.struck = []
    jump(hero, stats, grid, events)
    dropLate(hero, grid)
    cutJump(hero)
    if (!phase) {
      startMove(hero, "free")
      // Only a new press calls back what has just been thrown.
      if (hero.thrown) hero.attackWait = 0
    }
    tryAttack(now)
    tryDash(hero, now.stats, events)
  },
  plunge(now) {
    const { hero, events } = now
    attackOf(now.stats)?.during?.(now)
    const stats = blowStats(hero, now.stats)
    run(hero, stats, stats.speed * PLUNGE_STEERING)
    // A little up first, which shows what is coming.
    hero.vy = isPlunging(hero) ? PLUNGE_SPEED : -1
    tryDash(hero, now.stats, events)
  },
  free(now) {
    const { hero, stats, grid, events } = now
    faceWay(hero)
    run(hero, stats, stats.speed)
    jump(hero, stats, grid, events)
    dropLate(hero, grid)
    cutJump(hero)
    tryAttack(now)
    tryDash(hero, stats, events)
  },
}

const land = (hero: Hero, stats: Stats, events: GameEvent[]) => {
  const { x, y } = hero
  if (hero.move !== "plunge") events.push({ type: "land", x, y })
  else {
    hero.hasSlammed = true
    startMove(hero, "free")
    events.push({ type: "slam", x, y })
    if (stats.vault > 0 && hero.held.attack) vault(hero, stats)
    else hero.vx = 0
  }
}

/** The side of a wall beside it that it holds on to, or 0. */
const wallHeld = (hero: Hero, grid: Grid): Direction | 0 => {
  const way = wayOf(hero)
  const isBusy = hero.move !== "free" && hero.move !== "swing"
  if (way === 0 || hero.isGrounded || isBusy || hero.hopSteps > 0) return 0
  const isRunningUp = hero.wallSteps > 0
  if (hero.vy < 0 && !isRunningUp) return 0
  const column = Math.floor((hero.x + way * (hero.width / 2 + 1)) / CELL)
  const isWallAt = (up: number) =>
    cellAt(grid, column, Math.floor((hero.y - up) / CELL)) === "solid"
  // Hands and feet both need a hold. Whoever runs gets over the edge on its feet.
  if (!isWallAt(1) || (!isRunningUp && !isWallAt(hero.height * 0.7))) return 0
  return way > 0 ? 1 : -1
}

/** Up a wall that it holds on to, as long as it has breath for that. */
const runUp = (hero: Hero) => {
  if (hero.cling === 0 || hero.wallSteps === 0) return
  hero.wallSteps -= 1
  hero.vy = Math.min(hero.vy, -WALL_RUN_SPEED)
}

/** Goes as far as its speed takes it, or its haste. That leaves the speed alone. */
const goOn = (hero: Hero, grid: Grid) => {
  const { vx } = hero
  const faster = hasteOf(hero)
  const isHeld = hero.held.left !== hero.held.right
  if (faster === 1 || !isHeld) {
    moveBody(hero, grid)
    return
  }
  hero.vx = vx * faster
  moveBody(hero, grid)
  if (hero.vx !== 0) hero.vx = vx
}

/** What comes of standing on something, and of having just come down on it. */
export const stand = (
  hero: Hero,
  stats: Stats,
  wasGrounded: boolean,
  events: GameEvent[],
) => {
  hero.coyote = COYOTE_STEPS
  refresh(hero, stats)
  if (!wasGrounded) land(hero, stats, events)
}

const move = (hero: Hero, grid: Grid, stats: Stats, events: GameEvent[]) => {
  const wasGrounded = hero.isGrounded
  const isHeld = hero.move === "dash" && !dashOf(stats)?.falls
  if (!isHeld && hero.move !== "plunge") applyGravity(hero, stats)
  towByCraft({ hero, stats, grid, events })
  goOn(hero, grid)
  hero.cling = stats.clings ? wallHeld(hero, grid) : 0
  runUp(hero)
  if (hero.isGrounded) stand(hero, stats, wasGrounded, events)
  else hero.coyote = countDown(hero.coyote)
}

export const stepHero = (
  hero: Hero,
  stats: Stats,
  input: Input,
  grid: Grid,
  events: GameEvent[],
  tell: (what: "step" | "move" | "landed") => void = () => {},
) => {
  hero.jumpWait = countDown(hero.jumpWait)
  hero.attackWait = countDown(hero.attackWait)
  hero.dashWait = countDown(hero.dashWait)
  hero.spellWait = countDown(hero.spellWait)
  hero.conjureWait = countDown(hero.conjureWait)
  hero.takeWait = countDown(hero.takeWait)
  hero.lowWait = countDown(hero.lowWait)
  hero.jumpedSteps += 1
  readInput(hero, input, stats)
  hero.moveSteps += 1
  hero.hasSlammed = false
  hero.safeSteps = countDown(hero.safeSteps)
  hero.letGoSteps = countDown(hero.letGoSteps)
  hero.hopSteps = hero.move === "hurt" ? 0 : countDown(hero.hopSteps)
  hero.dashRest = countDown(hero.dashRest)
  if (hero.dashRest === 0) hero.dashesInRow = 0
  hero.spellRest = countDown(hero.spellRest)
  hero.conjuring = countDown(hero.conjuring)
  // What springs forgets nothing for as long as it stays in the air. And nobody goes on
  // with a row of blows before the weapon is back.
  if (stats.vault === 0 || hero.isGrounded) {
    hero.streakLeft = countDown(hero.streakLeft)
    if (!hero.thrown) hero.chainLeft = countDown(hero.chainLeft)
  }
  if (hero.streakLeft === 0) hero.streak = 0
  if (hero.chainLeft === 0) hero.chain = 0
  tell("step")
  if (hero.move === "knack") tell("move")
  else MOVES[hero.move]({ hero, stats, grid, events })
  const wasGrounded = hero.isGrounded
  move(hero, grid, stats, events)
  if (hero.isGrounded && !wasGrounded) tell("landed")
}
