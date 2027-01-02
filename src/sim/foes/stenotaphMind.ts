import type { Direction } from "@/src/sim/body"
import { CELL, cellAt, type Grid, isStoneAt, isThin } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { type Foe, setMood } from "./foe"
import type { IdeaOf } from "@/src/sim/ideas"

/** What the Stenotaph keeps of what he does. */
export type Clerk = Readonly<{
  /** Where he jumped off, and where he comes down. */
  fromX: number
  fromY: number
  toX: number
  toY: number
  /** Steps for which he takes in no more words, as one still rings in him. */
  deaf: number
  /** He is struck by a word just now, and not by a blow. */
  isTold: boolean
  /** Where the hero was when he looked up. */
  came: number
  /** Steps that he has been on this page. */
  paged: number
  /** What he has thought of for a family that he knows. */
  idea: IdeaOf<"recordHall"> | null
  /** What he still does before he has to catch his breath. */
  row: readonly string[]
  /** What his last row began with. */
  did: string
  /** The last thing that he did, and the one before that. */
  last: string
  before: string
  /** Steps since that row began. */
  since: number
  /** What he does now goes into his own memoirs. */
  isOfHim: boolean
  /** How far behind he is with writing, from blows in a row: at 1 he tips over. */
  behind: number
  /** His health in the last step, and steps since a blow took any of it. */
  was: number
  unhurt: number
  /** So long he leans over this time. */
  leans: number
  /** How many lines he has ruled. */
  lines: number
}>

const NOTHING: Clerk = {
  fromX: 0,
  fromY: 0,
  toX: 0,
  toY: 0,
  deaf: 0,
  isTold: false,
  came: 0,
  paged: 0,
  idea: null,
  row: [],
  did: "",
  last: "",
  before: "",
  since: 0,
  isOfHim: false,
  behind: 0,
  was: 0,
  unhurt: 0,
  leans: 0,
  lines: 0,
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
/** So long he leans right over if his own book has caught him, and each blow does more. */
export const CAUGHT_STEPS = 160
/** And so long if it was only too much to write down. */
export const SWAMPED_STEPS = 100

/** He can't stand up straight then, and hasn't got his pen. */
export const isCaught = ({ attack }: Foe) => attack === "caught"

/** He takes down all that the hero does, and does nothing else. */
export const isWriting = ({ attack }: Foe) => attack === "notes"

/** He can't be caught then: he only looks up, or turns the page. */
const isBusy = ({ attack }: Foe) =>
  attack === "" || attack === "wake" || attack === "crack"

/** He tips over, and what he was about to do comes to nothing. */
export const tipOver = (foe: Foe, run: Run, leans: number, what: string) => {
  foe.attack = "caught"
  setMood(foe, "rest")
  setClerk(foe, { leans, row: [], isOfHim: false, behind: 0 })
  antic(foe, run, what, { x: foe.x, y: foe.y - foe.height })
}

type Heard = Readonly<{ word: number; fromX: number; isOwn: boolean }>

/** He is struck by what he has written down himself, as hard as by any other blow. */
export const hear = (foe: Foe, run: Run, { word, fromX, isOwn }: Heard) => {
  if (isBusy(foe) || foe.safeSteps > 0 || clerkOf(foe).deaf > 0) return
  const way: Direction = foe.x < fromX ? -1 : 1
  setClerk(foe, { isTold: true })
  hurtFoe(run, foe, word, way, { isMighty: true, push: 0 })
  // It isn't a blow that he has to write down.
  setClerk(foe, { isTold: false, deaf: DEAF_STEPS, was: foe.health })
  if (foe.health <= 0 || isCaught(foe)) return
  tipOver(foe, run, CAUGHT_STEPS, isOwn ? "own word" : "caught")
}
