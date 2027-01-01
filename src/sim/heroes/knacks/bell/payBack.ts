import { clerkOf, hear } from "@/src/sim/foes/stenotaphMind"
import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"
import type { Blow, Harm } from "@/src/sim/heroes/knacks/knack"
import { middleOf } from "@/src/sim/body"
import { ownStats } from "@/src/sim/ringers"
import { bookIn, OWN_WORD, wordOf } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { isAtTrick } from "@/src/sim/champions/champion"
import { stunOf } from "@/src/sim/champions/bearing"
import type { Foe } from "@/src/sim/foes/foe"
import { stun, tell } from "./light"

/*
 * What the bellguard catches in his bell he pays back: his next blow has all of the
 * caught one in it, and whoever gets that reels for a moment, open to each blow. So it is
 * the hardest blows that are worth standing still for.
 */

/** What he gives back for each point of harm, as a part of a blow of his own. */
export const PAID_PART = 0.34
const PAID_PUSH = 1.9
const PAID_FREEZE = 12
/** For how long whoever gets it back reels, a lord too, and what blows on it count for. */
export const REELS_STEPS = 72
export const REELS_EDGE = 2

/** What he owes for this. A shot is turned back by itself, and spikes strike nobody. */
export const owedFor = ({ by, damage }: Harm): number => {
  if (by === "spikes" || typeof by !== "object" || "shot" in by) return 0
  // Whoever is only run into has struck no blow.
  return "foe" in by && by.foe.mood !== "strike" ? 0 : damage
}

/** The blow of this key pays what he owes, and no other does. Tells whether it is that one. */
export const pays = (
  state: BellguardKnack,
  run: Run,
  blow: Blow,
  key: string,
): boolean => {
  if (state.answers && state.owed > 0) {
    state.paying = { key, harm: state.owed, hasRung: false }
    state.owed = 0
  }
  const { paying } = state
  if (paying?.key !== key) return false
  blow.damage += ownStats(run).damage * paying.harm * PAID_PART
  blow.push *= PAID_PUSH
  blow.isMighty = true
  blow.isOfKnack = true
  return true
}

export const isReeling = ({ reeling }: BellguardKnack, run: Run, foe: Foe) =>
  reeling !== null && reeling.foe === foe.id && run.step < reeling.until

/** It has landed, and whoever is hit reels like a bell. */
export const hasPaid = (
  state: BellguardKnack,
  run: Run,
  { foe }: Readonly<Blow>,
) => {
  const { paying } = state
  if (!paying) return
  // What was written of the Stenotaph's blow is said to him, or stone would not feel it.
  const book = foe.kind === "stenotaph" ? bookIn(run) : undefined
  if (book && !clerkOf(foe).isTold) {
    const word = wordOf(book) * OWN_WORD
    hear(foe, run, { word, fromX: run.hero.x, isOwn: true })
  } else if (!isAtTrick(foe)) {
    stun(foe, run.hero, REELS_STEPS)
    foe.stunSteps = Math.max(foe.stunSteps, stunOf(foe, REELS_STEPS))
  }
  if (paying.hasRung) return
  state.reeling = { foe: foe.id, until: run.step + REELS_STEPS }
  paying.hasRung = true
  run.freeze = Math.max(run.freeze, PAID_FREEZE)
  tell(run, "paid", 0.7, middleOf(foe))
}
