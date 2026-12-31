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
  /** How far over the head a swing gets. Below 0 it stays under the top of it. */
  over: number
  /** How fast a swing takes the hero forward, and a hit throws it back. */
  lunge: number
  recoil: number
  /** From which part of its reach on a weapon has its tip. */
  tipFrom: number
  /** What is left of the damage where it hits nearer than that. */
  nearDamage: number
  /** How much more it throws a foe there. */
  nearPush: number
  /** How long it rests after a hit with its tip, or null for as long as ever. */
  tipRecovery: number | null
  /** While up is held it is thrust up, or thrown high. */
  goesHigh: boolean
  /** For how many steps a swing can be held back, and how much harder it gets. */
  chargeSteps: number
  chargeDamage: number
  /** For how long a hit stops everything. */
  hitFreeze: number
  /** It swings on and on while the key is held. */
  repeats: boolean
  /**
   * How much harder each hit in a row makes the next one, how many of them count,
   * and the steps until they are forgotten.
   */
  streakDamage: number
  streakMost: number
  streakSteps: number
  /**
   * How fast a swing from the ground throws the hero up, if it does. Then each
   * attack in the air is a plunge, which springs off the ground as well.
   */
  vault: number
  /**
   * It is a ladle, which so many hits or one shot fill. Then the next swing
   * serves soup, which hits so much harder than the ladle does.
   */
  ladleful: number
  soupDamage: number
  /** It is thrown as far as it reaches, and comes back. */
  isThrown: boolean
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
  /** Bees that fight along, and what each sting takes. */
  bees: number
  beeDamage: number
  /** What bursting out of its door takes from those around it, if it has a door. */
  doorDamage: number
}

/** What a weapon does that is swung as a sword is. */
export const PLAIN_WEAPON = {
  push: 1,
  cuts: 1,
  bounce: 18,
  over: 50,
  lunge: 8,
  recoil: 4,
  tipFrom: 0,
  nearDamage: 1,
  nearPush: 1,
  tipRecovery: null as number | null,
  goesHigh: false,
  chargeSteps: 0,
  chargeDamage: 1,
  hitFreeze: 5,
  repeats: false,
  streakDamage: 0,
  streakMost: 0,
  streakSteps: 0,
  vault: 0,
  ladleful: 0,
  soupDamage: 1,
  isThrown: false,
} satisfies Partial<Stats>

/**
 * What a hero has if its file doesn't say otherwise. A new stat goes in here with
 * the value at which it does nothing.
 */
export const PLAIN_STATS = {
  ...PLAIN_WEAPON,
  weight: 1,
  plunge: 1.2,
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
  bees: 0,
  beeDamage: 0,
  doorDamage: 0,
} satisfies Partial<Stats>
