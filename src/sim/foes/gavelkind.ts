import { cosOf, sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { type Box, boxOf } from "@/src/sim/body"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { isTooSoon } from "@/src/sim/turns"
import {
  type Foe,
  type FoeKind,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"
import { isDown, lieOn, restedFor, stayDown } from "./liesOn"

const NOTICES = 16 * CELL
/** It hangs so high over whoever it judges. */
const HANGS = 3.75 * CELL
const FLY_SPEED = 4.4
const TURNING = 0.07
const IDLE_STEPS = 50
/** From which step of its wind-up on it does what. */
export const WINDUP = {
  /** It has seen somebody: now its head dips, to get going. */
  dips: 9,
  /** Its head goes up, and its handle comes round under it. */
  heaves: 18,
  /** From here on its verdict stands: there is time to step aside. */
  aimed: 38,
  /** It leans back once more, and draws in its breath. That is the last sign. */
  cocks: 60,
  /** It whirls over. */
  goes: 72,
  ends: 78,
} as const
/** It only judges who is so far under it, and it gets there as it lifts its head. */
const LEAST_FALL = 1.6 * CELL
const ASIDE = 3.5 * CELL
/** It strains up by this much more while it holds its head up. */
const STRAINS_UP = 6
/** It has whirled over, and is this fast already. */
const FALLS_FROM = 16
const FALLS_BY = 2.2
const MOST_SPEED = 26
/** It can't fall for longer than this. */
const LONGEST_FALL = 70
/** Its head is stuck in the floor for so long, until it pulls that out. */
export const FREES = 84
export const REST_STEPS = 98
const POPS_OUT = 11
const TRAMPLES = 16
/** It only turns to who is so far beside it. */
const TURNS_AT = 0.7 * CELL

const HEAD = { width: 226, height: 112 }
/** Its handle sticks up out of its head, and is hit too. */
const HANDLE = { width: 58, height: 134 }
/** From the middle of its head to the middle of its handle, and to the end of that. */
const TO_HANDLE = (HEAD.height + HANDLE.height) / 2
const TO_KNOB = HEAD.height / 2 + HANDLE.height
/** How far its head goes aside on its way round. */
const SWINGS = 66

const TURN = Math.PI * 2
/** How far round it has gone by when, and it slows down at each of these. */
const KEYS = [
  [0, 0],
  [WINDUP.dips, 0.06],
  [WINDUP.heaves, -0.42],
  [WINDUP.aimed, 2.96],
  [WINDUP.aimed + 7, 2.76],
  [WINDUP.cocks, 2.66],
  [WINDUP.cocks + 7, 2.24],
  [WINDUP.goes, 2.2],
] as const

/** Slow, then fast, then slow. */
const swing = (part: number) => part * part * (3 - 2 * part)

/** How far it is turned, from 0 with its handle up, the way that it faces, and all round. */
const turnOf = ({ mood, moodSteps }: Foe): number => {
  if (mood !== "windup") return 0
  const { goes, ends } = WINDUP
  if (moodSteps >= goes) {
    const [, from] = KEYS[KEYS.length - 1]
    const part = Math.min(1, (moodSteps - goes) / (ends - goes))
    return from + (TURN - from) * part ** 1.3
  }
  const i = KEYS.findIndex(([at]) => at > moodSteps)
  const [[from, was], [to, will]] = [KEYS[i - 1], KEYS[i]]
  return was + (will - was) * swing((moodSteps - from) / (to - from))
}

/** It swells as it holds its breath, by so much, and once more for the last sign. */
const SWELLS = 0.12
const GASPS = 0.1
const swollen = ({ mood, moodSteps: at }: Foe): number => {
  if (mood !== "windup") return 1
  const { aimed, cocks, goes, ends } = WINDUP
  const part = (from: number, to: number) =>
    swing(clamp((at - from) / (to - from), 0, 1))
  const most = SWELLS * part(aimed, cocks) + GASPS * part(cocks, cocks + 7)
  return 1 + most * (1 - part(goes, ends - 1))
}

/** What is turned takes up so much from its middle on. */
const around = (
  x: number,
  y: number,
  { width, height }: Readonly<{ width: number; height: number }>,
  turn: number,
): Box => {
  const [cos, sin] = [Math.abs(cosOf(turn)), Math.abs(sinOf(turn))]
  const wide = (cos * width + sin * height) / 2
  const high = (sin * width + cos * height) / 2
  return { left: x - wide, right: x + wide, top: y - high, bottom: y + high }
}

type Lean = Readonly<{
  turn: number
  /** How many times as large as usual it is. */
  size: number
  /** Where the middle of its head is, beside its place, the way that it faces. */
  aside: number
  head: Box
  handle: Box
}>

/** How it holds itself now. Whatever of it is lowest is where its place is. */
export const leanOf = (foe: Foe): Lean => {
  const turn = turnOf(foe)
  const size = swollen(foe)

  const [cos, sin] = [cosOf(turn), sinOf(turn)]
  const aside = -SWINGS * sin
  const x = foe.x + aside * foe.facing
  const up =
    size *
    Math.max(
      (Math.abs(cos) * HEAD.height + Math.abs(sin) * HEAD.width) / 2,
      -cos * TO_KNOB + (Math.abs(sin) * HANDLE.width) / 2,
    )
  const y = foe.y - up
  const far = TO_HANDLE * size
  const handleX = x + sin * far * foe.facing
  const sized = ({ width, height }: typeof HEAD) => ({
    width: width * size,
    height: height * size,
  })
  return {
    turn,
    size,
    aside,
    head: around(x, y, sized(HEAD), turn),
    handle: around(handleX, y - cos * far, sized(HANDLE), turn),
  }
}

/** So much room it takes up over its place as it hangs there. */
const HANGS_UP = HEAD.height + HANDLE.height
/** And while it holds its head up. */
const STANDS = (1 + SWELLS) * (TO_KNOB + 1.85 * (HEAD.height / 2))
/** It doesn't come closer than this to the floor for that, which is over any hero. */
const LEAST_ROOM = 2.2 * CELL
const SINKS = 5

/** What is higher than this over the hero is out of the picture, or nearly so. */
const SEEN_UP = 8.4 * CELL

/** How high it may be at most, so that so much of it has room under the stone over it. */
const highestOf = (foe: Foe, run: Run, stands: number, seen = 0): number => {
  const { grid } = run.rooms[run.at]
  const roof = Math.max(
    seen,
    ...[-1, 0, 1].map((side) =>
      ceilingAbove(
        grid,
        foe.x + side * (HEAD.width / 2 - 1),
        foe.y - HEAD.height / 2,
      ),
    ),
  )
  return roof + stands
}

/** The floor under it is where the hero stood last. */
const takeAim = (foe: Foe, { hero }: Run) => {
  foe.aimX = hero.x
  if (hero.isGrounded || foe.aimY === 0) foe.aimY = hero.y
}

/** Two at once are never over the same place: they would hide each other. */
const APART = HEAD.width * 1.35

/** How far beside the hero it waits while it is for others to judge. */
const besideOf = (foe: Foe, { hero, rooms, at }: Run): number => {
  const isBefore = (other: Foe) => {
    const [theirs, own] = [other.mood !== "idle", foe.mood !== "idle"]
    if (theirs !== own) return theirs
    if (other.strikes !== foe.strikes) return other.strikes < foe.strikes
    return other.id < foe.id
  }
  const before = rooms[at].foes.filter(
    (other) =>
      other !== foe &&
      other.kind === foe.kind &&
      // One that is stuck is out of the way.
      !isDown(other) &&
      isBefore(other),
  ).length
  return before * APART * (foe.x < hero.x ? -1 : 1)
}

/** Nobody would see it among those who stand around the hero: it hangs over their heads. */
const overHeads = (foe: Foe, { hero, rooms, at }: Run): number =>
  Math.min(
    hero.y - HANGS,
    ...rooms[at].foes
      .filter(
        (other) =>
          other.isGrounded &&
          other.kind !== foe.kind &&
          Math.abs(other.y - hero.y) < CELL &&
          Math.abs(other.x - foe.x) < (other.width + foe.width) / 2,
      )
      .map(({ y, height }) => y - height - CELL / 4),
  )

/** For how long its head has been stuck in the floor, or null if it isn't. */
export const stuckFor = (foe: Foe) => (isDown(foe) ? restedFor(foe) : null)

/**
 * The hammer of a judge, and nobody holds it. It hangs over whoever it judges, lifts its
 * own head up high, and brings that straight down: step aside, and hit it while its head sticks in the floor. The floor
 * asks nobody whose friend they are.
 */
export const gavelkind: FoeKind = {
  name: "Gavelkind",
  mark: "u",
  width: HEAD.width,
  height: HEAD.height,
  health: 32,
  weight: 1.9,
  touch: 16,
  gold: 14,
  flies: true,
  goesWith: ["alphabite", "omnibus", "rubric"],
  parts: (foe) => {
    const { head, handle } = leanOf(foe)
    const hold = { box: handle, hurts: false }
    return foe.mood === "windup" ? [hold, { box: head, hurts: false }] : [hold]
  },
  tramples: (foe) =>
    foe.mood === "strike" ? { box: boxOf(foe), damage: TRAMPLES } : null,
  onHit: stayDown,
  feels(foe) {
    // The floor holds it, whatever hits it.
    if (isDown(foe)) Object.assign(foe, { vx: 0, vy: 0 })
  },
  act(foe, run) {
    lieOn(foe)
    const { hero } = run
    const { x, distance } = wayToHero(foe, run)
    switch (foe.mood) {
      case "idle": {
        if (Math.abs(x) > TURNS_AT) turnToHero(foe, run)
        if (distance > NOTICES) {
          foe.vx *= 0.9
          foe.vy *= 0.9
          break
        }
        const beside = besideOf(foe, run)
        // Under a floor that the hero is on, its handle doesn't stick up through that.
        const isUnder = hero.y < foe.y
        const hasRoom = isUnder || hero.y - foe.y > LEAST_ROOM
        const highest = hasRoom ? highestOf(foe, run, HANGS_UP) : 0
        const up = Math.max(overHeads(foe, run), highest) - foe.y
        flyBy(foe, x + beside, up, FLY_SPEED, TURNING)
        const isOver =
          beside === 0 && hero.y - foe.y > LEAST_FALL && Math.abs(x) < ASIDE
        if (!isOver || foe.moodSteps <= IDLE_STEPS) break
        takeAim(foe, run)
        setMood(foe, "windup")
        break
      }
      case "windup":
        // Another has just struck: it waits for that with its head up.
        if (foe.moodSteps === WINDUP.goes && isTooSoon(foe, run))
          foe.moodSteps -= 1
        if (foe.moodSteps <= WINDUP.aimed) {
          takeAim(foe, run)
          foe.vx = clamp((foe.aimX - foe.x) / 6, -FLY_SPEED, FLY_SPEED)
          foe.vy = 0
        } else {
          foe.vx = 0
          const isHeld = foe.moodSteps <= WINDUP.goes
          foe.vy = isHeld ? -STRAINS_UP / (WINDUP.goes - WINDUP.aimed) : 0
        }
        if (foe.aimY - foe.y >= LEAST_ROOM)
          foe.vy =
            clamp(
              highestOf(foe, run, STANDS, foe.aimY - SEEN_UP) - foe.y,
              0,
              SINKS,
            ) || foe.vy
        if (foe.moodSteps < WINDUP.ends) break
        setMood(foe, "strike")
        break
      case "strike": {
        foe.vx = 0
        const left = foe.aimY - foe.y
        const isDown = left <= 0 || (foe.isGrounded && foe.moodSteps > 1)
        if (isDown || foe.moodSteps > LONGEST_FALL) {
          foe.vy = 0
          run.events.push({ type: "verdict", x: foe.x, y: foe.y })
          setMood(foe, "rest")
        } else
          foe.vy = Math.min(
            left,
            MOST_SPEED,
            Math.max(FALLS_FROM, foe.vy) + FALLS_BY,
          )
        break
      }
      case "rest":
        foe.vx = 0
        foe.vy =
          foe.moodSteps < FREES
            ? 0
            : -POPS_OUT * 0.86 ** (foe.moodSteps - FREES)
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
