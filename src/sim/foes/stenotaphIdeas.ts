import type { Box } from "@/src/sim/body"
import { CELL, SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import { type IdeaOf, thoughtIn } from "@/src/sim/ideas"
import {
  type Book,
  bookIn,
  ECHO_STEPS,
  foldOf,
  type Line,
  recordIn,
} from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"
import type { Attack } from "./stenotaphAttacks"
import { antic, clerkOf, setClerk } from "./stenotaphMind"

/*
 * What the Stenotaph does with what he has thought of, for a family that has beaten him
 * twice: see `ideas.ts`. It is something else instead of the cross.
 */

type Idea = IdeaOf<"recordHall">

/** What he says of it, before he looks up. */
export const ideas = {
  /** All that hangs in the air is said at once: strike him, and be gone. */
  stop: { line: "You go on and on. Full stop." },
  /** The cross turned round: where one has just been is all that isn't struck out. */
  stays: { line: "Today, only what is written stays." },
} as const satisfies Record<Idea, unknown>

export const remember = (foe: Foe, run: Run) => {
  const idea = thoughtIn(run, "recordHall")
  if (!idea) return
  setClerk(foe, { idea })
  antic(foe, run, "has an idea", { x: foe.x, y: foe.y - foe.height })
}

/** What he does instead of what he always did. */
export const ownWay = (foe: Foe, attack: string): string => {
  const { idea } = clerkOf(foe)
  if (!idea) return attack
  // All that he has in his book comes at once with a full stop, so he needn't read it out.
  const isIt = attack === "cross" || (idea === "stop" && attack === "reads")
  return isIt ? idea : attack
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
    { length: Math.max(0, book.after - book.lines.length) },
    (): Line => ({ ...last, blows: [], his: null, isSaid: true }),
  )
  const all = [...missing, ...book.lines]
  const lines = all.map((line, i): Line => {
    const from = 1 + (i - 1) * AT_ONCE
    const said =
      i === 0
        ? []
        : all.slice(from, from + AT_ONCE).filter(({ isTold }) => isTold)
    const { his } = line
    const end = said.at(-1)
    if (!end) return { ...line, blows: [], his, isSaid: true }
    return {
      hero: end.hero,
      blows: said.flatMap(({ blows }) => blows),
      weight: Math.max(...said.map(({ weight }) => weight)),
      his,
      isTold: true,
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
/** It is where the hero was so many steps before he began. */
const STAYS_BEFORE = 9

const stays: Attack = {
  windupSteps: STAYS_WINDUP,
  isSteady: true,
  restSteps: RESTS,
  aim(foe, run) {
    if (foe.moodSteps > 1) return
    const book = bookIn(run)
    const { x } = book?.lines.at(-STAYS_BEFORE)?.hero ?? run.hero
    const edge = CELL + CLEAN
    foe.aimX = Math.max(edge, Math.min(2 * foldOf(run) - edge, x))
  },
  strike(foe, run) {
    if (foe.moodSteps === 1) antic(foe, run, "strikes out")
    return foe.moodSteps >= STAYS_STEPS
  },
}

export const newIdeas: Readonly<Record<Idea, Attack>> = { stop, stays }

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
