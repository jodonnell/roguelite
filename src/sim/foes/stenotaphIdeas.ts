import type { Box } from "@/src/sim/body"
import { CELL, SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import { draw, seedRandom } from "@/src/sim/random"
import {
  type Book,
  bookIn,
  ECHO_STEPS,
  foldOf,
  heardIn,
  type Line,
  recordIn,
} from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"
import type { Attack } from "./stenotaphAttacks"
import { antic, clerkOf, setClerk } from "./stenotaphMind"

/*
 * Whoever has beaten him twice is somebody whom he remembers. He has thought about it
 * since, and every other time he comes with an idea: something else instead of the cross.
 */

/** What he says of it, before he looks up. */
export const ideas = {
  /** All that hangs in the air is said at once: strike him, and be gone. */
  stop: { line: "You go on and on. Full stop." },
  /** The cross turned round: the echo is the only place that isn't struck out. */
  stays: { line: "Today, only what is written stays." },
} as const
export type IdeaName = keyof typeof ideas

/** So many wins he puts up with. */
const REMEMBERS_FROM = 2
/** What he has on him then, beside what he always leaves. */
const PURSE = 60
const OWN_NUMBERS = 53

export const remember = (foe: Foe, run: Run) => {
  if (run.wins < REMEMBERS_FROM) return
  // From numbers of its own, so that the rest of the fight is as it would be.
  const keeper = { random: seedRandom(run.random + OWN_NUMBERS) }
  const idea = ([null, null, "stop", "stays"] as const)[draw(keeper, 4)]
  if (!idea) return
  setClerk(foe, { idea })
  foe.purse += PURSE
  antic(foe, run, "has an idea", { x: foe.x, y: foe.y - foe.height })
}

/** He is proud of it: it comes at least so often, and for every cross. */
const EVERY = 4

/** What he does instead of what he always did. */
export const ownWay = (foe: Foe, run: Run, attack: string): string => {
  const { idea } = clerkOf(foe)
  const isDue = attack === "cross" || foe.turns % EVERY === EVERY - 1
  if (!idea || !isDue) return attack
  // On that page the echo is far away, on the other side.
  return idea === "stays" && bookIn(run)?.isMirrored ? attack : idea
}

/* The full stop. */
export const STOP_REACH = 94
const STOP_STEPS = 13
/** He takes his pen off the hero so long before it comes down. */
const PEN_RESTS = 21
/** All that is written is said within so many steps. */
const SAID_IN = 12
const AT_ONCE = Math.ceil((ECHO_STEPS - 1) / SAID_IN)

/** In how many steps a word is heard that would have come in so many, if he stops now. */
export const saidIn = (steps: number) => Math.ceil(steps / AT_ONCE)

/** The same book, but all that is still to be read comes right now. */
const sayAll = (book: Book): Book => {
  const last = book.lines.at(-1)
  if (!last) return book
  // The first line that is kept was read in this step, or is out of the book.
  const missing = Array.from(
    { length: Math.max(0, ECHO_STEPS - book.lines.length) },
    (): Line => ({ ...last, blows: [], his: null, isSaid: true }),
  )
  const all = [...missing, ...book.lines]
  const lines = all.map((line, i): Line => {
    const from = 1 + (i - 1) * AT_ONCE
    const said = i === 0 ? [] : all.slice(from, from + AT_ONCE)
    const { his } = line
    const end = said.at(-1)
    if (!end) return { ...line, blows: [], his, isSaid: true }
    return {
      hero: end.hero,
      blows: said.flatMap(({ blows }) => blows),
      weight: Math.max(...said.map(({ weight }) => weight)),
      his,
      isSaid: said.every(({ isSaid }) => isSaid),
    }
  })
  return { ...book, lines }
}

/** He took his time before it, and goes right on after it. */
const RESTS = 16

const stop: Attack = {
  windupSteps: 52,
  restSteps: RESTS,
  aim(foe, { hero }, stepsLeft) {
    if (stepsLeft < PEN_RESTS) return
    foe.aimX = hero.x
    foe.aimY = hero.y - hero.height / 2
  },
  strike(foe, run) {
    if (foe.moodSteps === 1) {
      const record = recordIn(run)
      if (record?.book) record.book = sayAll(record.book)
      antic(foe, run, "stops", { x: foe.aimX, y: foe.aimY })
    }
    return foe.moodSteps >= STOP_STEPS
  },
}

/* What is written stays. */
/** So far to each side of the echo the page stays clean. */
export const CLEAN = 112
/** So long that even a horse in full gallop can turn round and be back. */
export const STAYS_WINDUP = 82
const STAYS_STEPS = 14

const stays: Attack = {
  windupSteps: STAYS_WINDUP,
  isSteady: true,
  restSteps: RESTS,
  aim(foe, run) {
    if (foe.moodSteps > 1) return
    const book = bookIn(run)
    const steps = STAYS_WINDUP - foe.moodSteps + 1
    const line = book && heardIn(book, steps, foldOf(run))
    const { x } = line?.hero ?? run.hero
    const edge = CELL + CLEAN
    foe.aimX = Math.max(edge, Math.min(2 * foldOf(run) - edge, x))
  },
  strike(foe, run) {
    if (foe.moodSteps === 1) antic(foe, run, "strikes out")
    return foe.moodSteps >= STAYS_STEPS
  },
}

export const newIdeas: Readonly<Record<IdeaName, Attack>> = { stop, stays }

/** All of that page isn't one word, and would be heard wherever he is. */
export const isNotTakenDown = ({ attack }: Foe) => attack === "stays"

/** A round blot, as it is hit: three boxes are nearly one. */
const stopAt = (x: number, y: number): Box[] =>
  [
    [1, 0.42],
    [0.76, 0.76],
    [0.42, 1],
  ].map(([wide, high]) => ({
    left: x - STOP_REACH * wide,
    right: x + STOP_REACH * wide,
    top: y - STOP_REACH * high,
    bottom: y + STOP_REACH * high,
  }))

/** The page on both sides of what stays. */
export const struckOut = ({ aimX }: Foe): Box[] => {
  const high = { top: CELL, bottom: SCREEN_HEIGHT - 2 * CELL }
  return [
    { left: CELL, right: aimX - CLEAN, ...high },
    { left: aimX + CLEAN, right: SCREEN_WIDTH - CELL, ...high },
  ].filter(({ left, right }) => right > left)
}

/** Where one of these hurts as he strikes. */
export const strokesOf = (foe: Foe): Box[] | null => {
  if (foe.attack === "stop") return stopAt(foe.aimX, foe.aimY)
  if (foe.attack === "stays") return struckOut(foe)
  return null
}
