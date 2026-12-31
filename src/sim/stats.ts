import type { HeroName } from "./heroes"
import type { CraftName } from "./weapons/ways"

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
  /** How many times as much a blow takes from a foe that is open to it. */
  edge: number
  /** How far a swing gets, from the middle of the body. */
  reach: number
  /** The steps of a swing: before it can hit, while it hits, and after. */
  windup: number
  active: number
  recovery: number
  /** How far over the head a swing gets. Below 0 it stays under the top of it. */
  over: number
  /** And how far under the feet, in the air. */
  under: number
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
  /** A hero strikes with its own body, wherever its weapon is just now. */
  isByBody: boolean
  /** Its weapon isn't the one that it set out with. */
  isFound: boolean
  /** What hits is on its own around the hero, and not where a swing would be. */
  isLoose: boolean
  /** The weapon whose own way it is fought with, see `weapons/ways/`. */
  way: CraftName | null
  /** Whose way to attack and to dash it has, if not that of all. See `styles/`. */
  ownAttack: HeroName | null
  ownDash: HeroName | null
  speed: number
  /** How fast it leaves the ground: a hero has to get up 3 cells. */
  jumpSpeed: number
  /** How well it steers in the air, how strongly it is pulled down, and its fastest fall. */
  airControl: number
  gravity: number
  fallSpeed: number
  /** How fast and for how many steps it dashes, and from one dash to the next. */
  dashSpeed: number
  dashSteps: number
  dashRest: number
  /**
   * Fireflies sent out by one spell, what each sting takes, and for how many steps
   * they rest when they are back. The witch's are her knack, and go by a swing.
   */
  fireflies: number
  fireflyDamage: number
  fireflyRest: number
  /** How often it can cast a spell that it has found, until it has to fight again. */
  casts: number
  /** Jumps in the air, on top of the one from the ground. */
  airJumps: number
  /** Dashes before the hero has to land again. */
  dashes: number
  /** Nothing hurts the hero while it dashes. */
  dashIsSafe: boolean
  /** The part that a hit loses if the hero is as healthy as it gets. */
  skin: number
  /** What that takes from all who are near then, as a part of the damage. */
  scald: number
  /** Once in each room it keeps on its feet with the last of its health. */
  lastStand: boolean
  /** How much harder its weapon is on a foe that is still unhurt. */
  keen: number
  /** How many sparks fly off such a blow, and off any foe that falls. */
  keenSparks: number
  lastSparks: number
  /** From how much farther away coins come, and what they take on their way. */
  coinReach: number
  coinBite: number
  /** The gold that each room pays when it is won. */
  roomPay: number
  /** A swing right after a dash needs no wind-up. */
  dashCut: boolean
  /** Shots that it cuts fly back. */
  returnsShots: boolean
  /** Its swings hit behind it as well. */
  allRound: boolean
  /** How far a plunge that lands hits what stands near. */
  slamReach: number
  /** The health it gets back for each foe that falls. */
  healthPerFoe: number
  /** What a jump in the air takes from who is under it, as a part of the damage. */
  airKick: number
  /** A plunge that lands throws those who are near up into the air. */
  heaves: boolean
  /** For how many steps whoever it dashes through is held. */
  thornSteps: number
  /** Its flames burn on after they have burned somebody. */
  flamesLast: boolean
  /** To how many more foes those fly on that get out by themselves. */
  strayHelpings: number
  /** What flies on from every third swing goes through all. */
  charmGoesOn: boolean
  /** What the shell takes from all who are near as it hatches. */
  shellDamage: number
  /** The helm sends back shots as well. */
  answersShots: boolean
  /** How much harder a firefly stings each next foe. */
  helpingGrows: number
  /** Nothing guards a foe from a blow after it has stood still. */
  isMeant: boolean
  /** It can dash again as soon as it has been in a pocket. */
  pocketDash: boolean
  /** How much harder a swing gets by a hit that didn't stop it. */
  leaven: number
  /** Weapons that wait for it where a run begins, and whether a spell does. */
  atticWeapons: number
  atticSpell: boolean
  /** How much harder a blow is that answers one of the other hand. */
  duet: number
  duetRings: boolean
  /** As it casts a found spell, pages blow all away. */
  loosePages: boolean
  /** The first cast in each room costs nothing. */
  givesCast: boolean
  /** How many shards fly on from a jar, and from furniture that is struck. */
  jarShards: number
  splinters: number
  /** They fly to both sides, and through all. */
  shardsGoOn: boolean
  /** How much harder each bounce makes the next plunge, and how many count. */
  hopDamage: number
  mostHops: number
  /** After a few of them, its landing sends a gust both ways. */
  hopGust: boolean
  /** For how many steps the foe that is nearest to it then sticks where it is. */
  stickSteps: number
  /** How much health it can have on top of all of it, by what heals it. */
  honeyKept: number
  /** When the last of that is lost, all who are near stick. */
  potBursts: boolean
  /** How fast it falls at most while jump is held, if that slows it at all. */
  floatSpeed: number | null
  /** It holds on to walls, slides down them slowly, and hops off them. */
  clings: boolean
  /** For how many steps it runs up a wall, until it only clings to it. */
  wallRun: number
  /** The part of its gold that it drops when it is hit. */
  goldDropped: number
  /** Moths, each of which takes a hit for it. New ones come in every room. */
  moths: number
  /** Bees that fight along, and what each sting takes. */
  bees: number
  beeDamage: number
  /** What bursting out of its door takes from those around it, if it has a door. */
  doorDamage: number
  /** How often it hatches again where it would fall. */
  eggs: number
  /** The part of its health that it hatches with. */
  eggHealth: number
  /** The part that hits lose while it swings, and then they don't stop it either. */
  steadiness: number
  /** Hits that take no more than this don't stop it in a blow, a dash or a plunge. */
  poise: number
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
  /** How many fireflies get out by themselves, now and then as it swings. */
  strays: number
  /** To how many more foes a firefly flies on after the first. */
  helpings: number
  /** How much harder it hits after it has stood still for a moment. */
  patience: number
  /** How much harder it hits a foe from behind, which then spills some gold. */
  backstab: number
}

/** What a weapon does that is swung as a sword is. */
export const PLAIN_WEAPON = {
  push: 1,
  cuts: 1,
  bounce: 18,
  over: 50,
  under: 30,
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
  isByBody: false,
  isLoose: false,
  way: null as CraftName | null,
} satisfies Partial<Stats>

/**
 * What a hero has if its file doesn't say otherwise. A new stat goes in here with
 * the value at which it does nothing.
 */
export const PLAIN_STATS = {
  ...PLAIN_WEAPON,
  isFound: false,
  ownAttack: null,
  weight: 1,
  edge: 1,
  jumpSpeed: 21,
  airControl: 1,
  gravity: 1,
  fallSpeed: 23,
  dashSpeed: 23,
  dashSteps: 12,
  dashRest: 32,
  ownDash: null,
  plunge: 1.2,
  goldShare: 1,
  fireflies: 0,
  fireflyDamage: 0,
  fireflyRest: 0,
  casts: 1,
  airJumps: 0,
  dashes: 1,
  dashIsSafe: false,
  skin: 0,
  scald: 0,
  lastStand: false,
  keen: 0,
  keenSparks: 0,
  lastSparks: 0,
  coinReach: 0,
  coinBite: 0,
  roomPay: 0,
  dashCut: false,
  returnsShots: false,
  allRound: false,
  slamReach: 0,
  healthPerFoe: 0,
  stickSteps: 0,
  airKick: 0,
  heaves: false,
  thornSteps: 0,
  flamesLast: false,
  strayHelpings: 0,
  charmGoesOn: false,
  shellDamage: 0,
  answersShots: false,
  helpingGrows: 1,
  isMeant: false,
  pocketDash: false,
  leaven: 0,
  atticWeapons: 0,
  atticSpell: false,
  duet: 0,
  duetRings: false,
  loosePages: false,
  givesCast: false,
  jarShards: 0,
  splinters: 0,
  shardsGoOn: false,
  hopDamage: 0,
  mostHops: 0,
  hopGust: false,
  honeyKept: 0,
  potBursts: false,
  floatSpeed: null,
  clings: false,
  wallRun: 0,
  goldDropped: 0,
  moths: 0,
  bees: 0,
  beeDamage: 0,
  doorDamage: 0,
  eggs: 0,
  eggHealth: 0,
  steadiness: 0,
  poise: 0,
  answer: 0,
  dashDamage: 0,
  flames: 0,
  charm: 0,
  charmSteps: 0,
  strays: 0,
  helpings: 0,
  patience: 0,
  backstab: 0,
} satisfies Partial<Stats>

/** What a blow takes in the middle, whether the foe is open to it or not. */
export const usualDamage = ({ damage, edge }: Stats) =>
  (damage * (1 + edge)) / 2
