import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import {
  antic,
  hear,
  isCaught,
  SENTENCE_STEPS,
} from "@/src/sim/foes/stenotaphMind"
import { isNotTakenDown } from "@/src/sim/foes/stenotaphIdeas"
import type { Hero } from "@/src/sim/hero"
import { hurtHero } from "@/src/sim/hurt"
import {
  type Book,
  ECHO_STEPS,
  foldOf,
  heardIn,
  type Line,
  openBook,
  OWN_WORD,
  type OwnWords,
  wordOf,
} from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { harmsOf, kindOf } from "@/src/sim/stepFoes"
import { type FurnitureKind, tell } from "./piece"

/** What a blow of its own echo takes from the hero, and what his does. */
const ECHO_DAMAGE = 12
const HIS_DAMAGE = 13

/** A blow is heard to come this long before it does. */
const WARNS_STEPS = 20

/** Whether a blow begins so many steps from now. */
const beginsIn = ({ lines }: Book, steps: number) => {
  const [before, now] = [steps - 1, steps].map(
    (at) => lines[lines.length - ECHO_STEPS + at - 1]?.blows.length ?? 0,
  )
  return now > 0 && before === 0
}

export const clerkIn = ({ rooms, at }: Run) =>
  rooms[at].foes.find(({ kind }) => kind === "stenotaph")

/** The hero as it is now: some of what it keeps is changed in place. */
const portraitOf = (hero: Hero): Hero => ({
  ...hero,
  thrown: hero.thrown && { ...hero.thrown },
  knack: hero.knack && { ...hero.knack },
})

const wordsOf = (foe: Foe): OwnWords => {
  const isHarmless =
    foe.mood !== "strike" ||
    isNotTakenDown(foe) ||
    !!kindOf(foe.kind).isHarmless?.(foe)
  return { foe: { ...foe }, harms: isHarmless ? [] : harmsOf(foe) }
}

const isMetBy = (boxes: readonly Box[], body: Box) =>
  boxes.some((box) => overlaps(box, body))

/** Lets this be done once more, to whoever is there now. */
const readOut = (run: Run, book: Book, { hero, blows, weight, his }: Line) => {
  if (run.ending) return
  const harms = his?.harms ?? []
  const by = { piece: "greatRecord" } as const
  const me = boxOf(run.hero)
  if (isMetBy(blows, me)) hurtHero(run, ECHO_DAMAGE, hero.x, by)
  else if (his && isMetBy(harms, me)) hurtHero(run, HIS_DAMAGE, his.foe.x, by)
  const clerk = clerkIn(run)
  if (!clerk) return
  const word = wordOf(book)
  if (his && isMetBy(harms, boxOf(clerk))) {
    hear(clerk, run, { word: word * OWN_WORD, fromX: his.foe.x, isOwn: true })
  } else if (isMetBy(blows, boxOf(clerk))) {
    hear(clerk, run, { word: word * weight, fromX: hero.x, isOwn: false })
  }
}

/**
 * The wall of the hall of records, which is a book that lies open. All that is done
 * before it is written there, and done once more by an echo as it is read out.
 */
export const greatRecord: FurnitureKind = {
  step(piece, run) {
    const book = piece.book ?? openBook(run)
    const clerk = clerkIn(run)
    // He drops his pen as he is caught, and soon loses the page.
    if (clerk && isCaught(clerk) && clerk.moodSteps >= SENTENCE_STEPS) {
      if (book.lines.length > 0) {
        const { x, y, height } = clerk
        antic(clerk, run, "loses his page", { x, y: y - height })
      }
      piece.book = { ...book, lines: [], struck: [], weight: 1, read: null }
      return
    }
    const read = heardIn(book, 1, foldOf(run))
    const line: Line = {
      hero: portraitOf(run.hero),
      blows: book.struck,
      weight: book.weight,
      his: book.hasHis && clerk ? wordsOf(clerk) : null,
    }
    const lines = [...book.lines, line].slice(-ECHO_STEPS)
    piece.book = { ...book, lines, struck: [], weight: 1, read }
    if (beginsIn(piece.book, WARNS_STEPS)) tell(run, piece, "warns")
    if (read) readOut(run, piece.book, read)
  },
}
