import { type Box, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { boxOfThing, canSend, LEFT } from "@/src/sim/foes/notarantulaThings"
import {
  canTurn,
  type Clause,
  sheetBox,
  SLOTS,
  willOf,
} from "@/src/sim/foes/notarantulaWill"
import type { Run } from "@/src/sim/state"

/*
 * What a bot knows of the Notarantula: that one of her pages may be turned over, which
 * of them it would rather leave to her, and what it can send back. All of it is seen.
 */

/** What it is worth to turn the page that it has chosen, or only some page, in health. */
const CHOSEN_WORTH = 34
const ANY_WORTH = 9
const SENT_WORTH = 26
/** What a step of the way costs, and what tea is worth to who has lost everything. */
const WAY_COST = 0.11
const TEA_WORTH = 150

const isHers = ({ kind }: Foe) => kind === "notarantula"

/** What comes of turning this page, for somebody who stands here. */
const worthOf = ({ hero, stats }: Run, { thing, slot }: Clause): number => {
  const { costs, holds } = LEFT[thing]
  const way = Math.abs(SLOTS[slot] - hero.x) * WAY_COST
  const need = 1 - hero.health / stats.health
  return (thing === "tea" ? TEA_WORTH * need : costs + holds) - way
}

/** The page that it would rather turn than any other now. */
const chosen = (run: Run, foe: Foe): Clause | undefined => {
  const open = willOf(foe).page.filter((one) => canTurn(foe, one))
  return open.toSorted((a, b) => worthOf(run, b) - worthOf(run, a))[0]
}

export const pageToTurn = (run: Run, foe: Foe): readonly Box[] | null => {
  const clause = isHers(foe) ? chosen(run, foe) : undefined
  return clause ? [sheetBox(foe, clause.slot)] : null
}

/** What a blow at this place is worth, for what it turns over or sends back. */
export const worthOfWill = (
  run: Run,
  foes: readonly Foe[],
  box: Box,
): number => {
  const foe = foes.find(isHers)
  if (!foe) return 0
  const { page, things } = willOf(foe)
  const isSent = things.some(
    (thing) => canSend(thing) && overlaps(box, boxOfThing(thing)),
  )
  if (isSent) return SENT_WORTH
  const met = page.find(
    (one) => canTurn(foe, one) && overlaps(box, sheetBox(foe, one.slot)),
  )
  if (!met) return 0
  return met.slot === chosen(run, foe)?.slot ? CHOSEN_WORTH : ANY_WORTH
}
