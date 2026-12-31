import type { LitGlass } from "./paint"

/** Rooms with so much light coming in, of 1 at most, need none of their own. */
const ENOUGH = 0.05
/** How much brighter the glass of a room gets that lets nothing in. */
const MOST = 0.75

/**
 * How brightly the glass of a room is lit once it is won. Light is what one gets for a
 * fight, so where the windows are small or there are none, the walls give it.
 */
export const wonLevelOf = ({ shine }: Pick<LitGlass, "shine">): number => {
  const sum = shine.reduce((all, light) => all + light, 0)
  const share = sum / shine.length
  return 1 + MOST * Math.max(0, 1 - share / ENOUGH)
}
