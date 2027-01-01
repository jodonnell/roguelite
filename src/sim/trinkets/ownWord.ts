import type { Foe } from "@/src/sim/foes/foe"
import { hear } from "@/src/sim/foes/stenotaphMind"
import { bookIn, OWN_WORD, wordOf } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"

/**
 * Nothing gets through the stone of the Stenotaph but what he has said himself. What
 * was taken out of a blow of his is that.
 */
export const sayBack = (run: Run, foe: Foe, fromX: number) => {
  const book = bookIn(run)
  if (foe.kind !== "stenotaph" || !book) return
  hear(foe, run, { word: wordOf(book) * OWN_WORD, fromX, isOwn: true })
}
