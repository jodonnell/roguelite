import type { Levels } from "@/src/sim/upgrades"
import type { HeroGlass } from "../heroes/figure"
import { LIGHT_FROM } from "../heroes/figure"

/** How much broader the weapon is with each step of the handle, and of what has no end. */
const BROADER = 0.14
const BROADEST = 1.7
/** How much more of it leaves light behind with each whetstone. */
const SHARPER = 0.11

/** What was bought for the weapon is seen in it, whatever a hero holds. */
export const workedOf = (levels: Levels): HeroGlass["worked"] => {
  const { whetstone = 0, heavyHandle = 0, oneMoreStroke = 0 } = levels
  return {
    broad: Math.min(BROADEST, 1 + BROADER * (heavyHandle + oneMoreStroke / 2)),
    lightFrom: LIGHT_FROM - SHARPER * whetstone,
  }
}
