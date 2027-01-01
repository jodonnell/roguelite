import { type Box, boxOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/*
 * Counts how somebody plays, a person or a bot, step by step and by the same measure:
 * `npm run balance me` and `npm run replay <file> habits` print it.
 */

/** How the play of somebody is counted, step by step. */
export type Tally = {
  steps: number
  hits: number
  lost: number
  /** How many hits came from behind its back. */
  behind: number
  felled: number
  swings: number
  /** Those that had somebody in reach, and those of them that hit nobody. */
  aimed: number
  missed: number
  /** Those that met a guard. */
  clanged: number
  /** With a lord in the room: how long that was, and how long it was far from him. */
  lordSteps: number
  farSteps: number
  /** How long a lord lay open, and for how much of that it was near him. */
  openSteps: number
  nearOpenSteps: number
  /** Hits that it took in the middle of its own swing. */
  trades: number
  /** New presses of any key. */
  presses: number
  /**
   * After each wind-up that began near it, how many steps it took until it pressed
   * another key that moves it. Infinity if it did nothing of the kind for so long.
   */
  answers: number[]
}

const FAR = 6 * CELL
const NEAR = 4 * CELL
/** A wind-up so near is one to answer, and this soon a press was no answer to it. */
const WARNS_WITHIN = 5 * CELL
const SOONEST = 6
const LATEST = 50
const MOVES = ["jump", "dash", "down", "left", "right"] as const

/** A swing that ends so far from somebody might have hit. */
const ALMOST = 1.25

export const isLord = ({ kind }: Foe) => !!kindOf(kind).isBoss

const gapTo = ({ hero }: Run, { left, right }: Box) =>
  Math.max(left - hero.x, hero.x - right, 0)

const mayHit = (run: Run) =>
  run.rooms[run.at].foes.some((foe) => {
    const box = boxOf(foe)
    const { hero, stats } = run
    const isLevel = box.bottom > hero.y - 200 && box.top < hero.y + 20
    return isLevel && gapTo(run, box) < stats.reach * ALMOST
  })

export const createTally = () => {
  const tally: Tally = {
    steps: 0,
    hits: 0,
    lost: 0,
    behind: 0,
    felled: 0,
    swings: 0,
    aimed: 0,
    missed: 0,
    clanged: 0,
    lordSteps: 0,
    farSteps: 0,
    openSteps: 0,
    nearOpenSteps: 0,
    trades: 0,
    presses: 0,
    answers: [],
  }
  /** When each wind-up began that isn't answered yet, and the mood of each foe. */
  let warned: number[] = []
  let moods = new Map<number, Foe["mood"]>()
  let held: Input = NO_INPUT
  let wasSwinging = false
  let health = Infinity
  const watchKeys = (run: Run, input: Input) => {
    const isNew = (key: keyof Input) => input[key] && !held[key]
    const keys = Object.keys(input) as (keyof Input)[]
    tally.presses += keys.filter(isNew).length
    const hasMoved = MOVES.some(isNew)
    held = input
    warned = warned.filter((began) => {
      const since = tally.steps - began
      const isAnswer = hasMoved && since >= SOONEST
      if (!isAnswer && since < LATEST) return true
      tally.answers.push(isAnswer ? since : Infinity)
      return false
    })
    const { foes } = run.rooms[run.at]
    for (const foe of foes) {
      const isNear =
        Math.hypot(foe.x - run.hero.x, foe.y - run.hero.y) < WARNS_WITHIN
      const begins = foe.mood === "windup" && moods.get(foe.id) !== "windup"
      if (begins && isNear) warned.push(tally.steps)
    }
    moods = new Map(foes.map(({ id, mood }) => [id, mood]))
  }
  let swing = { isAimed: false, hasHit: true, hasClanged: false }
  const endSwing = () => {
    tally.aimed += swing.isAimed ? 1 : 0
    tally.missed += swing.isAimed && !swing.hasHit ? 1 : 0
    tally.clanged += swing.hasClanged ? 1 : 0
    swing = { isAimed: false, hasHit: true, hasClanged: false }
  }
  return {
    tally,
    /** Counts what has just happened. */
    watch(run: Run, input: Input) {
      const { hero } = run
      const { foes } = run.rooms[run.at]
      tally.steps += 1
      watchKeys(run, input)
      for (const event of run.events) {
        if (event.type === "swing") {
          endSwing()
          tally.swings += 1
          swing = { isAimed: false, hasHit: false, hasClanged: false }
        }
        if (event.type === "foeFell") tally.felled += 1
        if (event.type === "foeHit") swing.hasHit = true
        if (event.type === "clang") {
          swing.hasHit = true
          swing.hasClanged = true
        }
        if (event.type !== "heroHurt") continue
        tally.hits += 1
        // The last blow often takes more than there was.
        tally.lost += Math.min(event.damage, health)
        if (wasSwinging) tally.trades += 1
        const by = foes.find(({ id }) => id === event.foe)
        if (by && (by.x - hero.x) * hero.facing < 0) tally.behind += 1
      }
      health = hero.health
      wasSwinging = hero.move === "swing"
      if (wasSwinging) swing.isAimed ||= mayHit(run)
      const lords = foes.filter(isLord)
      if (lords.length === 0) return
      const near = Math.min(...lords.map(({ x }) => Math.abs(x - hero.x)))
      tally.lordSteps += 1
      tally.farSteps += near > FAR ? 1 : 0
      const open = lords.filter(({ mood }) => mood === "rest")
      if (open.length === 0) return
      tally.openSteps += 1
      const isNear = open.some(({ x }) => Math.abs(x - hero.x) < NEAR)
      tally.nearOpenSteps += isNear ? 1 : 0
    },
    end: endSwing,
  }
}

/** What is told of how somebody plays. Each is a number, and a part of all is from 0 to 1. */
const MEASURES = {
  "hits a minute": (all: Tally) => inAMinute(all, all.hits),
  "health a minute": (all: Tally) => inAMinute(all, all.lost),
  "felled a minute": (all: Tally) => inAMinute(all, all.felled),
  "steps to answer a wind-up": ({ answers }: Tally) => middleOf(answers),
  "wind-ups without an answer": ({ answers }: Tally) =>
    answers.filter((steps) => steps === Infinity).length / answers.length,
  "presses a second": (all: Tally) => inAMinute(all, all.presses) / 60,
  "swings that missed": ({ missed, aimed }: Tally) => missed / aimed,
  "swings at iron": ({ clanged, swings }: Tally) => clanged / swings,
  "hit while it swung": ({ trades, hits }: Tally) => trades / hits,
  "hit from behind": ({ behind, hits }: Tally) => behind / hits,
  "far from a lord": ({ farSteps, lordSteps }: Tally) => farSteps / lordSteps,
  "near an open lord": ({ nearOpenSteps, openSteps }: Tally) =>
    nearOpenSteps / openSteps,
}
export type Habit = keyof typeof MEASURES
export type Habits = Readonly<Record<Habit, number>>
export const habitNames = Object.keys(MEASURES) as Habit[]

const inAMinute = ({ steps }: Tally, count: number) =>
  (count / steps) * 60 * STEPS_PER_SECOND

/** Of those that were given at all. */
const middleOf = (answers: readonly number[]) => {
  const given = answers.filter(Number.isFinite).toSorted((a, b) => a - b)
  return given[given.length >> 1] ?? NaN
}

/** All of these together, as if it had been one long game. */
export const habitsOf = (tallies: readonly Tally[]): Habits => {
  const all = createTally().tally
  for (const one of tallies) {
    for (const key of Object.keys(all) as (keyof Tally)[]) {
      if (key === "answers") all.answers.push(...one.answers)
      else all[key] += one[key]
    }
  }
  const entries = habitNames.map((name) => [name, MEASURES[name](all)])
  return Object.fromEntries(entries) as Habits
}

/** More than that often nobody presses, misses or is hit, so that less tells nothing. */
const LEAST = 0.03

/**
 * How far one is from the other: 0 is the same, and 0.7 is about half or twice as much of
 * each habit. What only one of them has done at all isn't compared.
 */
export const farFrom = (one: Habits, other: Habits): number => {
  const apart = habitNames
    .map((name) =>
      Math.abs(
        Math.log(Math.max(LEAST, one[name]) / Math.max(LEAST, other[name])),
      ),
    )
    .filter(Number.isFinite)
  return apart.reduce((sum, far) => sum + far, 0) / apart.length
}
