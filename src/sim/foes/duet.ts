import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { draw, pick } from "@/src/sim/random"
import { launch, type Shot, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type Foe, setMood, turnToHero } from "./foe"

/*
 * How Huffkin and Dame Treble fight together: a bellows and an organ pipe, who
 * can't agree on which of them makes the music. At first they take turns, and play
 * together now and then. Weakened, they no longer wait for each other to be done.
 * And once one of them has fallen, the other has to do without.
 */

/** One attack, as one of the two does it. */
export type Turn = Readonly<{
  windupSteps: number
  restSteps: number
  /** Gets to where it begins. Tells whether it is there. */
  approach?: (foe: Foe, run: Run) => boolean
  /** Does a step of the wind-up. */
  windup?: (foe: Foe, run: Run) => void
  /** Does a step of the strike. Tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
  /** What its rest is called, if not as the attack. */
  endsIn?: string
}>

/** What one of the two can do, and how it gets about in between. */
type Player = Readonly<{
  turns: Readonly<Record<string, Turn>>
  /** What it does by itself, and what it only does once it is alone. */
  solos: readonly string[]
  lament: string
  stroll: (foe: Foe, run: Run, other: Foe | undefined) => void
}>

export const HEALTH = 760
const ENTRANCE_STEPS = 150
const GRIEF_STEPS = 120
const QUARREL_STEPS = 78

/** Between two attacks, both only look at the hero for so long. */
const BREATH_STEPS = 22
/** With less than this part of all their health, they no longer wait so long. */
const HASTY_BELOW = 0.7
const HASTY_BREATH_STEPS = 12
/** While one is out of breath for so long, the other begins, and covers it. */
const OVERLAP_STEPS = 12
const HASTY_OVERLAP_STEPS = 2
/** What their times are for one that is alone, and for one that is nearly done. */
const ALONE = 0.88
const NEARLY_DONE = 0.76

/** One that is left takes heart: it has at least this part of its health. */
const HEART = 0.4

/**
 * Who is next: one of them, or the two as one. One of them has an odd number of turns,
 * so that its two attacks meet others of its partner the next time round.
 */
const AT_FIRST = [
  "huffkin",
  "treble",
  "huffkin",
  "treble",
  "chord",
  "treble",
] as const
const LATER = [
  "treble",
  "huffkin",
  "skylark",
  "huffkin",
  "treble",
  "huffkin",
  "chord",
] as const

/** What an attack is called while one still gets to where it begins. */
const TO = "to "

/** How far apart they stand when they play together. */
const TOGETHER = 122
const GATHER_SPEED = 9
const GATHER_WITHIN = 3

const WAVE_SPEED = 11
const VOICE_SIZE = 56
const VOICE_DAMAGE = 18
const SWELLS = 16

const clamp = (value: number, from: number, to: number) =>
  Math.max(from, Math.min(to, value))

const LEFTMOST = 3 * CELL
const RIGHTMOST = (SCREEN_COLUMNS - 3) * CELL
export const inRoom = (x: number) => clamp(x, LEFTMOST, RIGHTMOST)

/** Goes to a place, and stands there. */
export const goTo = (foe: Foe, x: number, speed: number) => {
  foe.vx = clamp(x - foe.x, -speed, speed)
}

/** Falls as all do that don't fly. */
export const settle = (foe: Foe) => {
  foe.vy = Math.min(20, foe.vy + 1.2)
}

export const thud = (foe: Foe, run: Run, x = foe.x, y = foe.y) =>
  run.events.push({ type: "thud", x, y })

/** The other one of the two, if it is still there. */
export const otherOf = (foe: Foe, run: Run): Foe | undefined => {
  const kind = foe.kind === "huffkin" ? "treble" : "huffkin"
  return run.rooms[run.at].foes.find((other) => other.kind === kind)
}

/** Sends sound along the floor, or over the heads of those who stand there. */
export const sound = (
  run: Run,
  way: number,
  at: Readonly<{ x: number; y: number }>,
  look: ShotLook = "groan",
  waits = 0,
) =>
  launch(run, {
    look,
    size: VOICE_SIZE,
    damage: VOICE_DAMAGE,
    gravity: 0,
    ...at,
    vx: way * WAVE_SPEED,
    vy: 0,
    waits,
  })

/** What comes down hard sends a wave on. It swells first, so that it can be jumped. */
export const shake = (foe: Foe, run: Run, x: number, ways = [-1, 1]) => {
  thud(foe, run, x)
  for (const way of ways) sound(run, way, { x, y: foe.y }, "groan", SWELLS)
}

/** The two come together, face to face. Tells whether both are there. */
export const gather = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  if (!other) return true
  settle(foe)
  const middle = (foe.x + other.x) / 2
  // On the very same spot, one of them has to give way.
  const isLeft = foe.x === other.x ? foe.kind === "huffkin" : foe.x < other.x
  const half = TOGETHER / 2
  const place = clamp(middle, LEFTMOST + half, RIGHTMOST - half)
  foe.facing = isLeft ? 1 : -1
  goTo(foe, place - foe.facing * half, GATHER_SPEED)
  const apart = Math.abs(other.x - foe.x)
  const isInside = Math.abs(middle - place) < GATHER_WITHIN
  const isThere = Math.abs(apart - TOGETHER) < GATHER_WITHIN && isInside
  if (isThere) foe.vx = 0
  return isThere && foe.isGrounded && other.isGrounded
}

/** Both have had enough of each other, and see nothing else. */
export const quarrel = (run: Run, both: readonly Foe[]) => {
  for (const foe of both) {
    setMood(foe, "rest")
    foe.attack = "quarrel"
    foe.vx = 0
  }
  const x = (both[0].x + both[1].x) / 2
  const y = both[0].y - both[0].height
  run.events.push({ type: "quarrel", x, y })
}

/** Weakened, or alone: they do more, and wait less. */
export const isRoused = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  return !other || foe.health + other.health < 2 * HEALTH * HASTY_BELOW
}

export const paceOf = ({ isAlone, health }: Foe) =>
  !isAlone ? 1 : health < HEALTH * 0.4 ? NEARLY_DONE : ALONE

/** Only a strike hurts who touches it. */
export const isHarmless = ({ mood }: Foe) => mood !== "strike"
/**
 * It is shut tight, and blows do nothing, until it has done what it does and is out
 * of breath. So each attack has to be answered before it can be paid back.
 */
export const isShut = ({ mood }: Foe) => mood !== "rest"

/** Has nothing to do just now. */
export const isFree = ({ mood, attack }: Foe) =>
  mood === "idle" && !attack.startsWith(TO) && attack !== "entrance"

const begin = (foe: Foe, attack: string) => {
  setMood(foe, "idle")
  foe.attack = TO + attack
}

/** Does something by itself, but not the same as the last time. */
const beginSolo = (foe: Foe, run: Run, names: readonly string[]) => {
  foe.solo = pick(
    run,
    names.filter((name) => name !== foe.solo),
  )
  begin(foe, foe.solo)
}

/** Whether it rolls on, away from the hero. */
const isPast = ({ x, vx, waits = 0, age }: Shot, { hero }: Run) =>
  age > waits && (x - hero.x) * vx > 0

/** Begins its next attack, if it is its turn. */
const takeTurn = (
  foe: Foe,
  run: Run,
  { solos, lament }: Player,
  other: Foe | undefined,
) => {
  if (!other) {
    if (foe.moodSteps < BREATH_STEPS * paceOf(foe)) return
    // First of all, what it has just learned.
    beginSolo(foe, run, foe.solo ? [lament, ...solos] : [lament])
    return
  }
  const isHasty = isRoused(foe, run)
  const breath = isHasty ? HASTY_BREATH_STEPS : BREATH_STEPS
  if (foe.moodSteps < breath) return
  const order = isHasty ? LATER : AT_FIRST
  const next = order[(foe.turns + other.turns) % order.length]
  const isOtherFree = isFree(other) && other.moodSteps >= breath
  if (next === "chord" || next === "skylark") {
    if (!isOtherFree) return
    begin(foe, next)
    begin(other, next)
    foe.turns += 1
    return
  }
  if (next !== foe.kind) return
  // Nothing may still be on its way to the hero, so that one is answered at a time.
  const covers = isHasty ? HASTY_OVERLAP_STEPS : OVERLAP_STEPS
  const isOtherDone =
    other.mood === "rest" &&
    other.attack !== "quarrel" &&
    other.moodSteps >= covers &&
    run.shots.every((shot) => shot.isFriendly || isPast(shot, run))
  if (!isOtherFree && !isOtherDone) return
  beginSolo(foe, run, solos)
  foe.turns += 1
}

/** It stands there for a while, and nothing can hurt or be hurt. */
const pause = (foe: Foe, steps: number): boolean => {
  settle(foe)
  foe.vx = 0
  foe.safeSteps = 2
  return foe.moodSteps >= steps
}

const mourn = (foe: Foe, run: Run) => {
  setMood(foe, "idle")
  foe.attack = "grief"
  foe.solo = ""
  foe.health = Math.max(foe.health, HEALTH * HEART)
  // Whatever they still had in the air was for two.
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
}

const QUARREL: Turn = {
  windupSteps: 0,
  restSteps: QUARREL_STEPS,
  strike: () => true,
}

const moveOn = (foe: Foe, run: Run, player: Player, other: Foe | undefined) => {
  if (foe.attack === "entrance") {
    if (other) foe.facing = other.x < foe.x ? -1 : 1
    if (!pause(foe, ENTRANCE_STEPS)) return
    foe.attack = "ready"
    setMood(foe, "idle")
    // One of the two has the first word.
    if (foe.kind === "huffkin") foe.turns = draw(run, 2)
    return
  }
  if (foe.attack === "grief") {
    if (!pause(foe, GRIEF_STEPS)) return
    foe.attack = "ready"
    setMood(foe, "idle")
    return
  }
  if (isFree(foe)) {
    turnToHero(foe, run)
    settle(foe)
    player.stroll(foe, run, other)
    takeTurn(foe, run, player, other)
    return
  }
  const attack = foe.attack.slice(TO.length)
  const { approach } = player.turns[attack]
  if (approach && !approach(foe, run)) return
  foe.attack = attack
  setMood(foe, "windup")
}

/** Decides what one of the two does in a step. */
export const playDuet = (foe: Foe, run: Run, player: Player) => {
  const other = otherOf(foe, run)
  if (!other && !foe.isAlone) {
    foe.isAlone = true
    if (foe.attack) mourn(foe, run)
  }
  if (!foe.attack) foe.attack = "entrance"
  if (foe.mood === "idle") {
    moveOn(foe, run, player, other)
    return
  }
  const turn = foe.attack === "quarrel" ? QUARREL : player.turns[foe.attack]
  const pace = paceOf(foe)
  switch (foe.mood) {
    case "windup":
      foe.vx = 0
      if (turn.windup) turn.windup(foe, run)
      else settle(foe)
      if (foe.moodSteps >= turn.windupSteps * pace) setMood(foe, "strike")
      break
    case "strike":
      if (!turn.strike(foe, run)) break
      if (turn.endsIn) foe.attack = turn.endsIn
      setMood(foe, "rest")
      break
    case "rest":
      foe.vx = 0
      settle(foe)
      if (foe.attack === "quarrel" && other) {
        foe.facing = other.x < foe.x ? -1 : 1
      }
      if (foe.moodSteps >= turn.restSteps * pace) setMood(foe, "idle")
      break
  }
}
