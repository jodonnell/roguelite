import { cosOf, sinOf } from "@/src/sim/angles"
import { boxOf, overlaps } from "@/src/sim/body"
import { CELL, SCREEN_COLUMNS, SCREEN_ROWS } from "@/src/sim/grid"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { draw } from "@/src/sim/random"
import { launch, type Shot } from "@/src/sim/shots"
import {
  counterOf,
  fallOut,
  furyOf,
  gather,
  goTo,
  hasHit,
  hasRoom,
  HEALTH,
  inRoom,
  isFree,
  isHarmless,
  isRoused,
  isTugged,
  lieFlat,
  openingIn,
  otherOf,
  paceOf,
  playDuet,
  settle,
  shake,
  sound,
  thud,
  FLAT_STEPS,
  type Turn,
  softness,
} from "./duet"
import { ROPE_TURNS } from "./duetRope"
import { umbrella } from "./duetUmbrella"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, type Part, setMood, turnToHero } from "./foe"

const WIDTH = 84
const HEIGHT = 276

const HOP_SPEED = 4.4
/** She keeps him between the hero and herself, so far away from him. */
const BEHIND_HIM = 180
/** Later on they take the hero in the middle, with her so far on the other side. */
const ACROSS = 400
const ALONE_AWAY = 230

const TIMBER_FROM = 200
const TIMBER_SPEED = 7.5
/** She doesn't run after a hero for longer than this. */
const TIMBER_PATIENCE = 110
const TIMBER_REST = 84
const FALL_STEPS = 10
const RISE_STEPS = 16

const NOTES = 9
const NOTES_APART = 200
/** For so long each stands in the floor, and can be knocked out of it. */
const NOTE_STAYS = 200
const FLOOR = (SCREEN_ROWS - 2) * CELL
const NOTE_SIZE = 44
/** The first note hangs for so long, and each other for so much longer. */
const NOTE_WAITS = 32
const NOTE_AFTER = 8
/** All of them have let go by then. */
const SUNG_STEPS = NOTE_WAITS + NOTES * NOTE_AFTER

const JUMP_STEPS = 16
const FLIGHT_SPEED = 46
/** With her head in the ceiling. */
const STUCK_AT = CELL + HEIGHT
const TRACK_STEPS = 24
const TRACK_SPEED = 4.5

const BEAT_STEPS = 48
const BEAT_WAITS = 20
/** A hero that stands is lower than this, and one that jumps is not. */
const OVER_HEADS = 150
/** Which of her four notes are high. */
const YODELS = [
  [false, true, false, true],
  [true, false, false, true],
  [false, true, true, false],
  [true, false, true, false],
]

const HALF_CIRCLE = Math.PI / 2

/**
 * How far she reaches out of her body: with her arms before and behind her, and above it
 * with her head or a hand, which is over this part of the floor.
 */
type Reach = Readonly<{
  ahead: number
  behind: number
  above: number
  over?: readonly [from: number, to: number]
}>
const REACHES: Readonly<Record<string, Reach>> = {
  "windup timber": { ahead: 105, behind: 130, above: 75, over: [-215, 0] },
  "windup scale": { ahead: 85, behind: 100, above: 150, over: [-60, 90] },
  "strike scale": { ahead: 120, behind: 30, above: 175, over: [-90, 110] },
  "windup yodel": { ahead: 75, behind: 195, above: 30 },
  "strike yodel": { ahead: 110, behind: 135, above: 75, over: [-90, 60] },
  "windup umbrella": { ahead: 75, behind: 75, above: 100, over: [-90, 90] },
  "strike umbrella": { ahead: 75, behind: 75, above: 110, over: [-90, 90] },
  "windup rope": { ahead: 70, behind: 70, above: 30 },
  "strike rope": { ahead: 60, behind: 20, above: 0 },
  "windup dive": { ahead: 75, behind: 45, above: 0 },
  "rest dive": { ahead: 75, behind: 75, above: 0 },
  "idle entrance": { ahead: 85, behind: 85, above: 75, over: [-60, 42] },
  "idle grief": { ahead: 85, behind: 85, above: 75 },
  "rest scale": { ahead: 65, behind: 65, above: 0 },
  "rest yodel": { ahead: 65, behind: 65, above: 0 },
  "rest umbrella": { ahead: 65, behind: 65, above: 0 },
  "rest timber": { ahead: 20, behind: 60, above: 75 },
  "rest flat": { ahead: 20, behind: 60, above: 75 },
}
/** Her arms are never quite still, and take a while to get where they belong. */
const AT_EASE: Reach = { ahead: 12, behind: 26, above: 8 }
const SETTLING: Reach = { ahead: 110, behind: 110, above: 80 }
const SETTLES_IN = 14
/** There he is beside her, and whoever strikes at him isn't to hit her arms instead. */
const BESIDE_HIM = ["chord", "skylark", "quarrel", "knot"]

/** Her arms and her head can be hit wherever they are, and hurt nobody. */
const partsOf = (foe: Foe): Part[] => {
  const { x, y, width, height, facing, mood, attack, moodSteps } = foe
  if (BESIDE_HIM.includes(attack)) return []
  const held = REACHES[`${mood} ${attack}`] ?? AT_EASE
  const isSettling = moodSteps >= 0 && moodSteps < SETTLES_IN
  const more = isSettling ? SETTLING : held
  const half = width / 2
  const { over = [-half, half] } = held
  const boxFrom = (from: number, to: number, top: number, bottom: number) => ({
    hurts: false,
    box: {
      left: x + (facing > 0 ? from : -to),
      right: x + (facing > 0 ? to : -from),
      top: y - top,
      bottom: y - bottom,
    },
  })
  const ahead = Math.max(held.ahead, more.ahead)
  const behind = Math.max(held.behind, more.behind)
  const above = Math.max(held.above, more.above)
  return [
    boxFrom(-half - behind, half + ahead, height * 0.9, height * 0.4),
    boxFrom(over[0], over[1], height + above, height * 0.9),
  ]
}

const SINGS = ["scale", "yodel", "umbrella"]
/** In the air any blow from beside her stops her. While she sings, one from above does. */
const isAnswer = (
  { attack, mood, isGrounded, crowd }: Foe,
  kind: BlowKind,
): boolean => {
  if (mood !== "strike") return false
  return attack === "dive"
    ? !isGrounded && !crowd?.isUnder
    : kind === "plunge" && SINGS.includes(attack)
}

const hasHim = (foe: Foe, run: Run) => {
  const him = otherOf(foe, run)
  return !!him && overlaps(boxOf(foe), boxOf(him))
}

/** She gets his dust in her face, if it flies past the hero to where she is. */
const chokes = (foe: Foe, run: Run) => {
  const isDusty = (shot: Shot) =>
    shot.look === "puff" &&
    !shot.isFriendly &&
    overlaps(boxOf(foe), boxOf(shot))
  if (foe.mood === "rest" || !hasRoom(foe) || !run.shots.some(isDusty)) return
  run.shots = run.shots.filter((shot) => !isDusty(shot))
  fallOut(foe, run)
}

/** How far she has toppled, as an angle: a quarter turn is flat on the floor. */
export const leanOf = (foe: Foe): number => {
  const { mood, attack, moodSteps } = foe
  const isFlat = mood === "rest" && attack === "flat"
  // She gets up faster to quarrel.
  if (mood === "rest" && attack === "quarrel" && foe.aimX) {
    return HALF_CIRCLE * Math.max(0, 1 - moodSteps / FALL_STEPS)
  }
  if (attack !== "timber" && !isFlat) return 0
  // `aimY` tells whether she lay there already as she was knocked over.
  if (mood === "strike" || (isFlat && !foe.aimY && moodSteps < FALL_STEPS)) {
    return HALF_CIRCLE * Math.min(1, moodSteps / FALL_STEPS) ** 2
  }
  if (mood !== "rest") return 0
  const left = (isFlat ? FLAT_STEPS : TIMBER_REST) * paceOf(foe) - moodSteps
  const part = Math.max(0, Math.min(1, left / RISE_STEPS))
  return HALF_CIRCLE * part * part * (3 - 2 * part)
}

/** What she is singing now, or is about to: whether it is high. */
export const isHighNow = ({ aimY, moodSteps }: Foe): boolean =>
  YODELS[aimY]?.[Math.floor((moodSteps - 1) / BEAT_STEPS)] ?? false

/** Topples about the edge of her foot. `aimX` is how far that has moved her. */
const topple = (foe: Foe) => {
  const lean = leanOf(foe)
  const [across, up] = [sinOf(lean), cosOf(lean)]
  foe.width = WIDTH * up + HEIGHT * across
  foe.height = HEIGHT * up + WIDTH * across
  const moved = ((HEIGHT * across + WIDTH * (1 - up)) / 2) * foe.facing
  if (lean === 0 && foe.aimX === 0) return
  foe.vx += moved - foe.aimX
  foe.aimX = moved
}

type Scale = Readonly<{ from: number; count: number; isUp: boolean }>
const hangNotes = (run: Run, { from, count, isUp }: Scale) => {
  for (let i = 0; i < count; i += 1) {
    const order = isUp ? i : count - 1 - i
    launch(run, {
      look: "quaver",
      size: NOTE_SIZE,
      damage: 10,
      gravity: 0.9,
      x: from + i * NOTES_APART,
      y: CELL * 1.2 + NOTE_SIZE,
      vx: 0,
      vy: 0,
      waits: NOTE_WAITS + order * NOTE_AFTER,
      landsAt: FLOOR,
    })
  }
}

/** What she has sung stands in the floor for a while: it harms nobody, and can be struck. */
const plantNotes = (run: Run) => {
  for (const shot of run.shots) {
    const isHers = shot.look === "quaver" && !shot.isFriendly
    if (!isHers || shot.landsAt === undefined || shot.gravity === 0) continue
    if (shot.y + shot.vy + shot.gravity < shot.landsAt) continue
    Object.assign(shot, {
      y: shot.landsAt,
      vy: 0,
      gravity: 0,
      isDown: true,
    })
    shot.lasts = shot.age + NOTE_STAYS
    run.events.push({ type: "bounced", x: shot.x, y: shot.y })
  }
}

const TURNS: Readonly<Record<string, Turn>> = {
  ...ROPE_TURNS,
  umbrella: umbrella.treble,
  /**
   * Falls flat on her face, on whoever is there. Get behind her, or away, and she lies
   * there, or has hit him.
   */
  timber: {
    windupSteps: 76,
    restSteps: TIMBER_REST,
    approach(foe, run) {
      settle(foe)
      turnToHero(foe, run)
      const to = run.hero.x - foe.facing * TIMBER_FROM
      goTo(foe, inRoom(to), TIMBER_SPEED)
      const isNear = Math.abs(run.hero.x - foe.x) <= TIMBER_FROM + CELL / 2
      return isNear || foe.moodSteps > TIMBER_PATIENCE
    },
    windup(foe, run) {
      settle(foe)
      foe.aimX = 0
      // She sways for a while before it is clear to where.
      if (foe.moodSteps < 16) turnToHero(foe, run)
    },
    strike(foe, run) {
      settle(foe)
      foe.vx = 0
      if (foe.moodSteps === FALL_STEPS) {
        const head = foe.x + foe.facing * (HEIGHT / 2)
        // What she sang last rolls on.
        shake(foe, run, head, [foe.facing])
      }
      if (foe.moodSteps <= FALL_STEPS) return false
      if (hasHit(foe)) return foe.moodSteps > FALL_STEPS + 3
      if (hasHim(foe, run) && fallOut(foe, run)) return false
      if (foe.moodSteps > FALL_STEPS + 3) lieFlat(foe, run)
      return false
    },
  },
  /**
   * Has a scale hang from the ceiling, and drops it. Stand between two notes, and then
   * knock those that stick in the floor back at the two.
   */
  scale: {
    windupSteps: 62,
    restSteps: 84,
    strike(foe, run) {
      settle(foe)
      foe.vx = 0
      if (foe.moodSteps === 1) {
        const middle = (SCREEN_COLUMNS * CELL - (NOTES - 1) * NOTES_APART) / 2
        const from = middle - CELL / 2 + draw(run, CELL)
        const isUp = draw(run, 2) === 0
        hangNotes(run, { from, count: NOTES, isUp })
        foe.aimY = isUp ? 1 : -1
      }
      if (foe.moodSteps <= SUNG_STEPS) return false
      foe.aimY = 0
      return true
    },
  },
  /** Has him pump her. He says when it is over, or is kept from it. */
  chord: {
    windupSteps: 60,
    restSteps: 0,
    approach: gather,
    strike(foe, run) {
      settle(foe)
      const him = otherOf(foe, run)
      return !him || him.mood === "rest" || isFree(him)
    },
  },
  /** Gets on his back, and is shot up to where the hero is. */
  skylark: {
    windupSteps: 54,
    restSteps: 0,
    approach: gather,
    windup(foe, run) {
      const him = otherOf(foe, run)
      if (!him) return
      const left = JUMP_STEPS - foe.moodSteps + 1
      const top = him.y - him.height
      foe.vx = left > 0 ? (him.x - foe.x) / left : 0
      const part = Math.min(1, foe.moodSteps / JUMP_STEPS)
      const over = sinOf(part * Math.PI) * CELL
      const to = him.y + (top - him.y) * part - over
      foe.vy = to - foe.y
    },
    strike(foe, run) {
      if (foe.moodSteps === 1) foe.aimY = inRoom(run.hero.x)
      const x = foe.aimY - foe.x
      const y = STUCK_AT - foe.y
      const far = Math.hypot(x, y)
      const part = Math.min(1, FLIGHT_SPEED / (far || 1))
      foe.vx = x * part
      foe.vy = y * part
      if (part < 1) return false
      thud(foe, run, foe.aimY, CELL)
      foe.aimY = 0
      foe.attack = "dive"
      setMood(foe, "windup")
      return false
    },
  },
  /** Comes loose, and down. Be elsewhere, and jump the waves that she makes. */
  dive: {
    windupSteps: 62,
    restSteps: 80,
    windup(foe, run) {
      foe.vy = 0
      const isLooking = foe.moodSteps < TRACK_STEPS
      if (isLooking) goTo(foe, inRoom(run.hero.x), TRACK_SPEED)
    },
    strike(foe, run) {
      foe.vx = 0
      foe.vy = Math.min(FLIGHT_SPEED, 6 + foe.moodSteps * 3)
      const isOnHim = foe.moodSteps > 1 && hasHim(foe, run)
      if (isOnHim && !hasHit(foe) && fallOut(foe, run)) {
        thud(foe, run)
        return false
      }
      if (foe.moodSteps < 2 || !foe.isGrounded) return false
      for (const way of [-1, 1]) {
        sound(run, way, { x: foe.x + (way * WIDTH) / 2, y: foe.y })
      }
      thud(foe, run)
      return true
    },
  },
  /** Has only her own breath, and her voice breaks: jump it, or stay down. */
  yodel: {
    windupSteps: 66,
    restSteps: 80,
    strike(foe, run) {
      settle(foe)
      foe.vx = 0
      if (foe.moodSteps === 1) foe.aimY = draw(run, YODELS.length)
      const notes = YODELS[0].length
      if (foe.moodSteps > notes * BEAT_STEPS) {
        foe.aimY = 0
        return true
      }
      if (foe.moodSteps % BEAT_STEPS !== 1) return false
      const isHigh = isHighNow(foe)
      const y = foe.y - (isHigh ? OVER_HEADS : 0)
      for (const way of [-1, 1]) {
        const at = { x: foe.x + way * WIDTH, y }
        sound(run, way, at, isHigh ? "squeal" : "groan", BEAT_WAITS)
      }
      return false
    },
  },
}

/** Her last sign comes so long before she lets go, whatever she is about to do. */
export const LAST_SIGN = 14
/** How many steps she winds up for, as long as she doesn't hurry. */
export const windupOf = (attack: string): number =>
  TURNS[attack]?.windupSteps ?? 0
/** How many steps are left of her wind-up. */
export const stepsToStrike = (foe: Foe): number =>
  windupOf(foe.attack) * paceOf(foe) - foe.moodSteps
/** How far she has come in her scale, from 0 to 1, and which way it goes. */
export const sungOf = ({ moodSteps, aimY }: Foe) => {
  const part = (moodSteps - NOTE_WAITS) / (NOTES * NOTE_AFTER)
  return { part: Math.max(0, Math.min(1, part)), way: aimY }
}

/** A tall tin organ pipe. She has the voice, and so she says that she is. */
export const treble: FoeKind = {
  name: "Dame Treble",
  mark: "t",
  width: WIDTH,
  height: HEIGHT,
  health: HEALTH,
  weight: 40,
  touch: 21,
  gold: 110,
  isBoss: true,
  flies: true,
  pace: paceOf,
  fury: furyOf,
  parts: partsOf,
  isHarmless,
  softness,
  opening: (foe) => openingIn(foe, TURNS),
  counter: counterOf(isAnswer),
  isTugged,
  feels(foe, run, { look }) {
    if (look === "puff" && hasRoom(foe)) fallOut(foe, run)
  },
  act(foe, run) {
    playDuet(foe, run, {
      turns: TURNS,
      solos: ["timber", "scale"],
      close: ["timber", "scale"],
      lament: "yodel",
      stroll(_, { hero }, him) {
        const side = Math.sign((him ?? foe).x - hero.x) || 1
        const to = !him
          ? hero.x + side * ALONE_AWAY
          : isRoused(foe, run)
            ? hero.x - side * ACROSS
            : him.x + side * BEHIND_HIM
        goTo(foe, inRoom(to), HOP_SPEED)
      },
    })
    chokes(foe, run)
    plantNotes(run)
    topple(foe)
  },
}
