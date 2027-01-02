import type { Foe } from "@/src/sim/foes/foe"

/**
 * Makes a beetle as small as it was when what heroes do was played and approved. How far
 * that reaches and throws is tried on a body of this size, whatever beetles look like now.
 */
export const standIn = <Body extends Foe>(foe: Body): Body =>
  Object.assign(foe, { width: 96, height: 64 })
