import { isHome } from "@/src/sim/legacy"
import { type GoldVow, payFor, type VowKind } from "./vow"

const SHARE = 0.33
/** So much more than usual is asked for, as a round sum, and at least so much. */
const MORE = 1.25
const ROUND = 50
const LEAST = 150
/** Who promises more gets more. The large ones are for when there is little else. */
const SUMS = [
  { more: 1, share: SHARE },
  { more: 2, share: 0.6 },
  { more: 3, share: 0.9 },
]

/** To be home alive with so much in the purse. */
export const gold: VowKind<GoldVow> = {
  offers: (past) =>
    SUMS.map(({ more, share }) => ({
      kind: "gold",
      gold:
        Math.max(LEAST, Math.floor((past.usual * MORE) / ROUND + 1) * ROUND) *
        more,
      pays: payFor(past, share),
    })),
  isKept(run, sworn, vow) {
    sworn.hasEnough = run.gold >= vow.gold
    return sworn.hasEnough && isHome(run)
  },
}
