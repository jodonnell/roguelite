/**
 * All that a hero is good and bad at. A hero starts with some, and upgrades and
 * quirks change them. Speeds are in pixels per step.
 */
export type Stats = {
  health: number
  /** Twice as heavy is thrown half as far. */
  weight: number
  /** What a swing takes from a foe, and how hard it throws it back. */
  damage: number
  push: number
  /** How many times one swing hits each foe. */
  cuts: number
  /** What a plunge takes, as a part of the damage, and how high it bounces. */
  plunge: number
  bounce: number
  /** What it gets of the gold there is: 1 is all as it comes. */
  goldShare: number
  /** How far a swing gets, from the middle of the body. */
  reach: number
  /** The steps of a swing: before it can hit, while it hits, and after. */
  windup: number
  active: number
  recovery: number
  speed: number
  /** Fireflies sent out by one spell, and the steps until the next. */
  fireflies: number
  fireflyDamage: number
  fireflyRest: number
  /** Jumps in the air, on top of the one from the ground. */
  airJumps: number
  /** Dashes before the hero has to land again. */
  dashes: number
  /** Nothing hurts the hero while it dashes. */
  dashIsSafe: boolean
  /** How far a plunge that lands hits what stands near. */
  slamReach: number
  /** The health it gets back for each foe that falls. */
  healthPerFoe: number
  /** How fast it falls at most while jump is held, if that slows it at all. */
  floatSpeed: number | null
  /** The part of its gold that it drops when it is hit. */
  goldDropped: number
  /** Moths, each of which takes a hit for it. New ones come in every room. */
  moths: number
  /** How often it hatches again where it would fall. */
  eggs: number
  /** The part of its health that it hatches with. */
  eggHealth: number
  /** The part that hits lose while it swings, and then they don't stop it either. */
  steadiness: number
  /** What each hit on it takes from the foes around it, as a part of its damage. */
  answer: number
  /** What a dash takes from all it goes through, as a part of the damage. */
  dashDamage: number
  /** How many flames a plunge that lands leaves on each side. */
  flames: number
  /**
   * What is left of the damage of every third swing as it flies on, and for how
   * many steps it does.
   */
  charm: number

  charmSteps: number
  /** To how many more foes a firefly flies on after the first. */
  helpings: number
  /** How much harder it hits after it has stood still for a moment. */
  patience: number
  /** How much harder it hits a foe from behind, which then spills some gold. */
  backstab: number
}

/**
 * What a hero has if its file doesn't say otherwise. A new stat goes in here with
 * the value at which it does nothing.
 */
export const PLAIN_STATS = {
  weight: 1,
  push: 1,
  cuts: 1,
  plunge: 1.2,
  bounce: 18,
  goldShare: 1,
  fireflies: 0,
  fireflyDamage: 0,
  fireflyRest: 0,
  airJumps: 0,
  dashes: 0,
  dashIsSafe: false,
  slamReach: 0,
  healthPerFoe: 0,
  floatSpeed: null,
  goldDropped: 0,
  moths: 0,
  eggs: 0,
  eggHealth: 0,
  steadiness: 0,
  answer: 0,
  dashDamage: 0,
  flames: 0,
  charm: 0,
  charmSteps: 0,
  helpings: 0,
  patience: 0,
  backstab: 0,
} satisfies Partial<Stats>
