/**
 * All that a hero is good and bad at. A hero starts with some, and upgrades and
 * quirks change them. Speeds are in pixels per step.
 */
export type Stats = {
  health: number
  /** Twice as heavy is thrown half as far. */
  weight: number
  speed: number
  /** Jumps in the air, on top of the one from the ground. */
  airJumps: number
  /** Dashes before the hero has to land again. */
  dashes: number
}
