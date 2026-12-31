/*
 * What happened to the castle, before the first of the family sets out. It is told
 * without a word in twenty seconds, once, and any key ends it.
 */

/** In which step each part of it begins. */
export const OPENING = {
  /** Something small comes by, climbs up to the belfry, and hides in the bell. */
  comes: 200,
  climbs: 290,
  arrives: 440,
  hides: 484,
  /** With each toll the castle moves, and some of its light goes out. */
  tolls: [566, 636, 706, 776],
  /** The family is thrown out by the last of them, and gets up again. */
  thrown: 780,
  rises: 900,
  /** They all agree on who is to go. */
  pushes: 960,
  goes: 1060,
  shuts: 1140,
  ends: 1200,
} as const

/** How often the bell has tolled by now. */
export const tollsBy = (steps: number) =>
  OPENING.tolls.filter((toll) => toll <= steps).length
