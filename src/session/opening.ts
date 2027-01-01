/*
 * What happened to the castle, before the first of the family sets out. It is told
 * without a word in fifteen seconds, once, and any key ends it.
 */

/** In which step each part of it begins. */
export const OPENING = {
  /** Something small comes by, climbs up to the belfry, and hides in the bell. */
  comes: 50,
  climbs: 130,
  arrives: 250,
  hides: 284,
  /** With each toll the castle moves, and some of its light goes out. */
  tolls: [340, 396, 452, 508],
  /** The family is thrown out by the last of them, and gets up again. */
  thrown: 512,
  rises: 610,
  /** They all agree on who is to go. */
  pushes: 660,
  goes: 740,
  shuts: 810,
  ends: 855,
} as const

/** How often the bell has tolled by now. */
export const tollsBy = (steps: number) =>
  OPENING.tolls.filter((toll) => toll <= steps).length
