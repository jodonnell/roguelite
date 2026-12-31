import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import {
  bookIn,
  ECHO_STEPS,
  foldOf,
  heardIn,
  mirrorBox,
  wordOf,
} from "@/src/sim/record"
import type { Run } from "@/src/sim/state"

/*
 * What a bot knows of the great record: that all blows come back, when and where, and
 * that one is well placed where the Stenotaph is going to be.
 */

/** What an echo of its own takes from it, and what one of his does. */
const ECHO_DAMAGE = 11
const HIS_DAMAGE = 18
/** Beside what the word itself takes, it leaves him open for a while. */
const CAUGHT_WORTH = 24
/** He may be gone by then, or the hero may be there itself. */
const HOPE = 0.6
/** He takes in no second word so soon after one. */
const DEAF = 100

const isHim = ({ kind }: Foe) => kind === "stenotaph"

/** Where he has to be struck at now, so that it is heard where he is. */
export const strikeAt = (run: Run, foe: Foe): Box | null => {
  const book = bookIn(run)
  if (!book?.isMirrored || !isHim(foe) || foe.attack === "caught") return null
  return mirrorBox(foldOf(run), boxOf(foe))
}

/** Goes along with a thought of a bot, and tells what comes of each step in it. */
export const recordFor = (run: Run, hero: Hero) => {
  const book = bookIn(run)
  if (!book) return null
  const fold = foldOf(run)
  /** When a word is already going to be heard where he is now. */
  const planted: number[] = []
  const him = run.rooms[run.at].foes.find(isHim)
  if (him) {
    for (let at = 1; at <= ECHO_STEPS; at += 1) {
      const line = heardIn(book, at, fold)
      if (line?.blows.some((box) => overlaps(box, boxOf(him)))) {
        planted.push(at)
      }
    }
  }
  let counted = -1
  return {
    /** What the echoes take from the hero in this step, if they meet it. */
    damageIn(t: number): number {
      const line = heardIn(book, t + 1, fold)
      if (!line) return 0
      const box = boxOf(hero)
      if (line.blows.some((one) => overlaps(one, box))) return ECHO_DAMAGE
      const harms = line.his?.harms ?? []
      return harms.some((one) => overlaps(one, box)) ? HIS_DAMAGE : 0
    },
    /** What it is worth to strike here, if he is going to be there. */
    strike(box: Box, t: number, last: readonly Foe[]): number {
      if (t < counted + DEAF && counted >= 0) return 0
      const foe = last.find(isHim)
      if (!foe || foe.attack === "wake" || foe.attack === "crack") return 0
      const heard = book.isMirrored ? mirrorBox(fold, box) : box
      if (!overlaps(heard, boxOf(foe))) return 0
      const at = t + ECHO_STEPS
      if (planted.some((one) => Math.abs(one - at) < DEAF)) return 0
      counted = t
      return (wordOf(book) + CAUGHT_WORTH) * HOPE
    },
  }
}
