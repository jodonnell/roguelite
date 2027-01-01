import type { Run } from "@/src/sim/state"
import { isWhole } from "./eggshellCrown"
import type { Find } from "./find"
import { heroMiddle, isRested, putThing, rest, tell } from "./harm"

/** A hit costs this much, and this part of all that is carried on top. */
const LEAST = 1
const PART = 0.01
/** All that is hit within so many steps is paid for at once. */
const PAID_STEPS = 18
/** So long the coins fly to whoever is hit. */
export const PAY_STEPS = 24

/** What the next hit costs. Whoever is rich pays more, so that it is felt. */
export const priceOfHit = ({ gold }: Pick<Run, "gold">): number =>
  LEAST + Math.ceil(gold * PART)

const canPay = (run: Run) => run.gold >= priceOfHit(run)

export const shopkeepersThumb: Find = {
  name: "The Shopkeeper's Thumb",
  line: "It has been on the scales all its life.",
  does: "Your hits do double damage, but cost gold.",
  more: "Each costs about 1% of the gold you carry.",
  theme: "crits",
  step(run) {
    const isPaid = !isRested(run, "shopkeepersThumb")
    if (isPaid || canPay(run)) run.finds.crit.isSure = true
  },
  on: {
    foeHit(run, { foe, isCrit }, isOwn) {
      // A crown makes them crits for nothing.
      if (!isOwn || !isCrit || isWhole(run)) return
      if (!isRested(run, "shopkeepersThumb") || !canPay(run)) return
      const price = priceOfHit(run)
      run.gold -= price
      rest(run, "shopkeepersThumb", PAID_STEPS)
      const from = heroMiddle(run)
      // It has no reach: what it tells is the price.
      tell(run, "shopkeepersThumb", from, price)
      putThing(run, {
        find: "shopkeepersThumb",
        ...from,
        foe,
        lasts: PAY_STEPS,
      })
    },
  },
  count: (run) => (canPay(run) ? priceOfHit(run) : 0),
  isOut: (run) => !canPay(run),
}
