import { type Box, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { boxOfThing, canSend } from "@/src/sim/foes/notarantulaThings"
import { pageToTurn, sheetBox, willOf } from "@/src/sim/foes/notarantulaWill"

/*
 * What a bot knows of the Notarantula: that a blow turns her page over, and what it can
 * send back. All of it is seen.
 */

/** What it is worth to turn a page, in health, and to send something back. */
const PAGE_WORTH = 34
const SENT_WORTH = 26

const isHers = ({ kind }: Foe) => kind === "notarantula"

/** It goes to the page and not to her, if there is one. */
export const pageInstead = (foe: Foe): readonly Box[] | null => {
  const page = isHers(foe) ? pageToTurn(foe) : null
  return page && [sheetBox(foe, page)]
}

/** What a blow at this place is worth, for what it turns over or sends back. */
export const worthOfWill = (foes: readonly Foe[], box: Box): number => {
  const foe = foes.find(isHers)
  if (!foe) return 0
  const page = pageToTurn(foe)
  if (page && overlaps(box, sheetBox(foe, page))) return PAGE_WORTH
  const isSent = willOf(foe).things.some(
    (thing) => canSend(thing) && overlaps(box, boxOfThing(thing)),
  )
  return isSent ? SENT_WORTH : 0
}
