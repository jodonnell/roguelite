import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import {
  boxOfThing,
  canSend,
  sendThing,
} from "@/src/sim/foes/notarantulaThings"
import {
  notaryIn,
  pageToTurn,
  sheetBox,
  turnOver,
  willOf,
} from "@/src/sim/foes/notarantulaWill"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, tell } from "./piece"

type Target = Readonly<{ box: Box; isAsked: boolean; strike: () => void }>

/** All that a blow meets: what lies there or rolls by, and then the page. */
const targetsIn = (run: Run): Target[] => {
  const foe: Foe | undefined = notaryIn(run)
  if (!foe) return []
  const { things } = willOf(foe)
  const page = pageToTurn(foe)
  return [
    ...things.filter(canSend).map((thing) => ({
      box: boxOfThing(thing),
      isAsked: thing.name === "bath",
      strike: () => sendThing(foe, run, thing),
    })),
    ...(page
      ? [
          {
            box: sheetBox(foe, page),
            isAsked: true,
            strike: () => turnOver(foe, run),
          },
        ]
      : []),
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
  struck(piece, run, _, which) {
    const target = targetsIn(run)[which]
    if (!target) return
    target.strike()
    const { left, right, top, bottom } = target.box
    const at = { x: (left + right) / 2, y: (top + bottom) / 2 }
    tell(run, piece, "struck", at)
  },
}
