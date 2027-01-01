import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import {
  boxOfThing,
  canSend,
  sendThing,
} from "@/src/sim/foes/notarantulaThings"
import {
  canTurn,
  notaryIn,
  sheetBox,
  turnOver,
  willOf,
} from "@/src/sim/foes/notarantulaWill"
import type { Run } from "@/src/sim/state"
import type { FurnitureKind } from "./piece"

type Target = Readonly<{ box: Box; isAsked: boolean; strike: () => void }>

/** All that a blow meets: what lies there or rolls by, and then the pages. */
const targetsIn = (run: Run): Target[] => {
  const foe: Foe | undefined = notaryIn(run)
  if (!foe) return []
  const { page, things } = willOf(foe)
  return [
    ...things.filter(canSend).map((thing) => ({
      box: boxOfThing(thing),
      isAsked: thing.name === "bath",
      strike: () => sendThing(foe, run, thing),
    })),
    ...page
      .filter(({ state }) => state !== "done")
      .map((clause) => ({
        box: sheetBox(foe, clause.slot),
        isAsked: canTurn(foe, clause),
        strike: () => turnOver(foe, run, clause.slot),
      })),
  ]
}

/**
 * What the Notarantula reads from, and what she hands out. A blow turns a page over, and
 * sends back what lies there. All of it is hers, so she keeps it: see `Will`.
 */
export const testament: FurnitureKind = {
  boxes: (_, run) => targetsIn(run).map(({ box }) => box),
  asks: (_, run) =>
    targetsIn(run)
      .filter(({ isAsked }) => isAsked)
      .map(({ box }) => box),
  struck(_, run, __, which) {
    targetsIn(run)[which]?.strike()
  },
}
