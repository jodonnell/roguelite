import type { Box, Direction } from "./body"
import type { Foe } from "./foes/foe"
import type { Piece } from "./furniture/piece"
import { CELL } from "./grid"
import { heroes } from "./heroes"
import type { Hero } from "./hero"
import type { Run } from "./state"
import { usualDamage } from "./stats"

/*
 * What the Stenotaph takes down of a fight. All that the hero does is done once more a
 * little later, by an echo of it, and the blows of that echo hurt whoever is there: the
 * hero, and him. It is plain data that is never changed in place, so that a bot which
 * thinks ahead can copy it with the piece that keeps it.
 */

/** So many steps after it was done, all is done again. */
export const ECHO_STEPS = 90
/** What a blow of the echo takes from him, before all that makes blows harder. */
const WORD = 56
/** His own word takes so much more from him. */
export const OWN_WORD = 1.7
/** Nobody's blows count for less there than this, or for more. */
const LEAST_MIGHT = 0.8
const MOST_MIGHT = 1.3

/** What he did himself, and where that did harm. */
export type OwnWords = Readonly<{ foe: Foe; harms: readonly Box[] }>

/** One step of the fight. */
export type Line = Readonly<{
  hero: Hero
  /** Where the hero has struck in it. */
  blows: readonly Box[]
  /** How great the greatest of them was: 1 is a plain one. */
  weight: number
  his: OwnWords | null
  /** Its blows were said before their time: see `foes/stenotaphIdeas.ts`. */
  isSaid?: boolean
}>

export type Book = Readonly<{
  /** What is still to be read out, the next first. */
  lines: readonly Line[]
  /** The blows of this step, until that is over. */
  struck: readonly Box[]
  weight: number
  /** What is read out now, already on the side where it is heard. */
  read: Line | null
  /** It comes from the other side of the fold. */
  isMirrored: boolean
  /** What he does himself is taken down as well. */
  hasHis: boolean
  /** What this ringer's blows are worth, beside those of others like it. */
  might: number
}>

/** So much harder this hero hits by now than it did as it set out. */
const mightOf = ({ stats, ringer }: Run) => {
  const own = usualDamage(heroes[ringer.hero].stats)
  const might = usualDamage(stats) / own
  return Math.max(LEAST_MIGHT, Math.min(MOST_MIGHT, might))
}

export const openBook = (run: Run): Book => ({
  lines: [],
  struck: [],
  weight: 1,
  read: null,
  isMirrored: false,
  hasHis: false,
  might: mightOf(run),
})

/** What one word takes from him. */
export const wordOf = ({ might }: Book) => WORD * might

/** The piece that keeps the book of this room, if it has one. */
export const recordIn = ({ rooms, at }: Run): Piece | undefined =>
  rooms[at].pieces.find(({ kind }) => kind === "greatRecord")

export const bookIn = (run: Run): Book | undefined => recordIn(run)?.book

/** From so many times a usual blow on it is a great one, and nothing counts for more than that. */
const GREAT_FROM = 1.5
const MOST_WEIGHT = 1.5

const weightOf = ({ stats }: Run, damage: number) => {
  const great = damage / usualDamage(stats) / GREAT_FROM
  return Math.max(1, Math.min(MOST_WEIGHT, great))
}

/**
 * A blow of the hero's was here. Every one of them is told, whatever it is struck with.
 * Whoever waits for a great one is heard as clearly as those who strike often.
 */
export const takeDown = (
  run: Run,
  box: Box,
  damageTo: (foe: Foe) => number,
) => {
  const record = recordIn(run)
  if (!record?.book) return
  const { book } = record
  const him = run.rooms[run.at].foes.find(({ kind }) => kind === "stenotaph")
  const weight = him ? weightOf(run, damageTo(him)) : 1
  record.book = {
    ...book,
    struck: [...book.struck, box],
    weight: Math.max(book.weight, weight),
  }
}

/** The fold in the middle of the hall. */
export const foldOf = ({ rooms, at }: Run) =>
  (rooms[at].grid[0].length * CELL) / 2

export const mirrorBox = (
  fold: number,
  { left, right, ...rest }: Box,
): Box => ({
  ...rest,
  left: 2 * fold - right,
  right: 2 * fold - left,
})

const flip = (way: Direction | 0): Direction | 0 =>
  way === 0 ? 0 : way > 0 ? -1 : 1

const mirrorHero = (fold: number, hero: Hero): Hero => ({
  ...hero,
  x: 2 * fold - hero.x,
  wasX: 2 * fold - hero.wasX,
  vx: -hero.vx,
  facing: hero.facing > 0 ? -1 : 1,
  guard: flip(hero.guard),
  cling: flip(hero.cling),
  tilt: -hero.tilt,
  thrown: hero.thrown && {
    ...hero.thrown,
    x: 2 * fold - hero.thrown.x,
    wasX: 2 * fold - hero.thrown.wasX,
    vx: -hero.thrown.vx,
  },
})

/** What is heard so many steps from now, on the side where that is: 1 is the next. */
export const heardIn = (
  { lines, isMirrored }: Book,
  steps: number,
  fold: number,
): Line | null => {
  const line = lines[lines.length - ECHO_STEPS + steps - 1]
  if (!line || !isMirrored) return line ?? null
  return {
    ...line,
    hero: mirrorHero(fold, line.hero),
    blows: line.blows.map((box) => mirrorBox(fold, box)),
  }
}

/** A new page: nothing of what was done before it is heard any more. */
export const turnPage = (
  run: Run,
  { isMirrored, hasHis }: Pick<Book, "isMirrored" | "hasHis">,
) => {
  const record = recordIn(run)
  if (!record) return
  const book = record.book ?? openBook(run)
  record.book = {
    ...book,
    isMirrored,
    hasHis,
    lines: [],
    struck: [],
    weight: 1,
    read: null,
  }
}
