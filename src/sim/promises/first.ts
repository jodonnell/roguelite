import { LAST_PART } from "@/src/sim/parts"
import { type FirstVow, payFor, type VowKind } from "./vow"
import { isWonBy } from "./won"

const SHARE = 0.5

/** To open the way to where nobody has been, and at last to quiet the bell. */
export const first: VowKind<FirstVow> = {
  offers: (past) =>
    past.deepest < LAST_PART || past.wins === 0
      ? [{ kind: "first", part: past.deepest + 1, pays: payFor(past, SHARE) }]
      : [],
  isKept: (run, _sworn, { part }) => isWonBy(run, part - 1),
}
