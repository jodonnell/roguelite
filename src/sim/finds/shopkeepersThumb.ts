import type { Run } from "@/src/sim/state"
import { isWhole } from "./eggshellCrown"
import type { Find } from "./find"
import { isRested, putThing, rest, tell } from "./harm"

/** A hit costs this much, and this part of all that is carried on top. */
const LEAST = 1
const PART = 0.01
/** All that is hit within so many steps is paid for at once. */
const PAID_STEPS = 18
/** So long the coins fly to whoever is hit. */
export const PAY_STEPS = 12

/** What the next hit costs. Whoever is rich pays more, so that it is felt. */
export const priceOfHit = ({ gold }: Pick<Run, "gold">): number =>
  LEAST + Math.ceil(gold * PART)

const canPay = (run: Run) => run.gold >= priceOfHit(run)

export const shopkeepersThumb: Find = {
  name: "The Shopkeeper's Thumb",
  line: "It has been on the scales all its life.",
  does: "Every hit is a crit and costs gold.",
  more: "The more you carry, the more it costs.",
  theme: "crits",
  step(run) {
    const isPaid = !isRested(run, "shopkeepersThumb")
    if (isPaid || canPay(run)) run.finds.crit.isSure = true
  },
  on: {
    foeHit(run, { x, y, foe, isCrit }, isOwn) {
      // A crown makes them crits for nothing.
      if (!isOwn || !isCrit || isWhole(run)) return
      if (!isRested(run, "shopkeepersThumb") || !canPay(run)) return
      const price = priceOfHit(run)
      run.gold -= price
      rest(run, "shopkeepersThumb", PAID_STEPS)
      tell(run, "shopkeepersThumb", { x, y }, 30, price)
      const { hero } = run
      const from = {
        x: hero.x + hero.facing * 20,
        y: hero.y - hero.height * 0.6,
      }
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
