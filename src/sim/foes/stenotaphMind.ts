import type { Direction } from "@/src/sim/body"
import { CELL, cellAt, type Grid, isStoneAt, isThin } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { type Foe, setMood } from "./foe"
import type { IdeaOf } from "@/src/sim/ideas"
import type { Old } from "./stenotaphOld"

/** What the Stenotaph keeps of what he does. */
export type Clerk = Readonly<{
  /** Where he jumped off, and where he comes down. */
  fromX: number
  fromY: number
  toX: number
  toY: number
  /** Steps for which he takes in no more words, as one still rings in him. */
  deaf: number
  /** Steps for which a word hurts him, but doesn't make him rock again. */
  wary: number
  /** He was caught in the middle of something the last time, and leaned right over. */
  leans: boolean
  /** How many words he has heard since he was caught. */
  words: number
  /** He is struck by a word just now: that is what his stone lets through. */
  isTold: boolean
  /** One of the old lords, whom he reads out. */
  old: Old | null
  /** Where the hero was when he looked up. */
  came: number
  /** Steps that he has been on this page. */
  paged: number
  /** What he has thought of for a family that he knows. */
  idea: IdeaOf<"recordHall"> | null
}>

const NOTHING: Clerk = {
  fromX: 0,
  fromY: 0,
  toX: 0,
  toY: 0,
  deaf: 0,
  wary: 0,
  leans: false,
  words: 0,
  isTold: false,
  old: null,
  came: 0,
  paged: 0,
  idea: null,
}

export const clerkOf = (foe: Foe): Clerk => foe.clerk ?? NOTHING
export const setClerk = (foe: Foe, what: Partial<Clerk>) => {
  foe.clerk = { ...clerkOf(foe), ...what }
}

/** A foe says what it just did, for whoever shows it or lets it be heard. */
export const antic = (
  foe: Foe,
  run: Run,
  what: string,
  at: Readonly<{ x: number; y: number }> = foe,
) => {
  const { x, y } = at
  run.events.push({ type: "antic", foe: "stenotaph", what, x, y })
}

/** What is under a place, be it a floor or what one can drop through. */
export const floorUnder = (grid: Grid, x: number, from: number): number => {
  const column = Math.floor(x / CELL)
  for (let row = Math.ceil(from / CELL); row < grid.length; row += 1) {
    const y = row * CELL
    if (isThin(cellAt(grid, column, row)) || isStoneAt(grid, x, y)) return y
  }
  return (grid.length - 1) * CELL
}

/** One word rings in him for so long before the next one can. */
const DEAF_STEPS = 9
/** How long he rocks, and how long he leans if he was caught in the middle of something. */
const ROCK_STEPS = 48
const LEAN_STEPS = 100
/** Whoever strikes more than once says a whole sentence: so many words of it count. */
export const SENTENCE = 3
/** Then he has lost the page, and nothing more of it is heard. */
export const SENTENCE_STEPS = 40
/** How much more it takes from him then. */
const MID_WORD = 1.5

/** He hardly listens to what is only said again, while he rocks or stands fast. */
const SAID_AGAIN = 0.03
/** While he has to stand fast for longer than this, not even that helps. */
const WARIEST = 45
/** What is said to him while he stands fast makes him do it for this much longer. */
const PATIENCE = 30

/** He can't stand up straight then, and hasn't got his pen. */
export const isCaught = ({ attack }: Foe) => attack === "caught"
export const isLeaning = (foe: Foe) => isCaught(foe) && clerkOf(foe).leans
export const caughtFor = (foe: Foe) =>
  clerkOf(foe).leans ? LEAN_STEPS : ROCK_STEPS

/** He can't be caught then: he only looks up, or turns the page. */
const isBusy = ({ attack }: Foe) =>
  attack === "" || attack === "wake" || attack === "crack"

type Heard = Readonly<{ word: number; fromX: number; isOwn: boolean }>

/** He is struck by what he has written down himself. Nothing else gets through stone. */
export const hear = (foe: Foe, run: Run, { word, fromX, isOwn }: Heard) => {
  const { deaf, wary } = clerkOf(foe)
  if (isBusy(foe) || foe.safeSteps > 0 || deaf > 0) return
  const isRocking = isCaught(foe)
  const isMidWord =
    !isRocking && (foe.mood === "windup" || foe.mood === "strike")
  const { words } = clerkOf(foe)
  const isGoingOn =
    isRocking && words < SENTENCE && foe.moodSteps < SENTENCE_STEPS
  const way: Direction = foe.x < fromX ? -1 : 1
  // Somebody who can wait finds him in the middle of something, and off his guard.
  const isOffGuard = isOwn || (isMidWord && wary < WARIEST)
  const isAgain = isRocking ? !isGoingOn : wary > 0 && !isOffGuard
  const damage = word * (isAgain ? SAID_AGAIN : isMidWord ? MID_WORD : 1)
  setClerk(foe, { isTold: true })
  hurtFoe(run, foe, damage, way, { isMighty: true, push: 0 })
  setClerk(foe, { isTold: false, deaf: DEAF_STEPS })
  // Whoever never stops talking isn't listened to.
  if (!isRocking && isAgain) {
    setClerk(foe, { wary: Math.max(clerkOf(foe).wary, WARIEST + PATIENCE) })
  }
  // He stands fast after he has rocked, but not in the middle of something.
  if (foe.health <= 0 || isAgain) return
  const top = { x: foe.x, y: foe.y - foe.height }
  if (isGoingOn) {
    if (!clerkOf(foe).leans) antic(foe, run, "leans", top)
    setClerk(foe, { leans: true, words: words + 1 })
    return
  }
  setClerk(foe, { leans: isMidWord || isOwn, words: 1 })
  foe.attack = "caught"
  setMood(foe, "rest")
  const what = isOwn ? "own word" : isMidWord ? "mid word" : "caught"
  antic(foe, run, what, top)
}
