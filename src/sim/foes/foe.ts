import type { Body, Box, Direction } from "@/src/sim/body"
import type { Reign } from "@/src/sim/champions/champion"
import type { Bond } from "@/src/sim/pairs/pair"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { isLedgeAhead } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { ShotLook } from "@/src/sim/shots"
import type { Hoard } from "@/src/sim/hunter/hoard"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import type { Crowd } from "./duet"
import type { Flight } from "./bridegoneWays"
import type { Vigil } from "./insomniarchEars"
import type { Idea } from "./eiderdowagerIdeas"
import type { Heft } from "./hundredwightHeft"
import type { IdeaName } from "@/src/sim/ideas"
import type { FoeName } from "./index"
import type { Bolt } from "./rodomontade"
import type { Hollow } from "./nobodyMind"
import type { Will } from "./notarantulaWill"
import type { Tray } from "./butlerflyTray"
import type { Tall } from "./tallboyarBody"
import type { Clerk } from "./stenotaphMind"
import type { Mind } from "./tollcrabMind"
import type { Span } from "./circumspectLegs"
import type { Opening } from "./opening"
import type { Seeking } from "@/src/sim/seek"

/**
 * Every attack goes through these in turn, so that it can always be seen coming:
 * "windup" is shown in warning, and only a "strike" may do more than a touch.
 */
export type Mood = "idle" | "windup" | "strike" | "rest"

export type Foe = Body & {
  kind: FoeName
  /** Its own number in its room. */
  id: number
  /** Where it belongs. */
  homeX: number
  homeY: number
  facing: Direction
  health: number
  mood: Mood
  /** For how many steps it has been in this mood. */
  moodSteps: number
  /** How often it has struck. */
  strikes: number
  /** Which attack its mood belongs to, if it has more than one. */
  attack: string
  /** For how many steps the hero has been behind it, if it minds. */
  behindSteps: number
  /** How often the hero has bounced on it since it last stood. */
  bounces: number
  /** How many blows its guard has met, or -1 once it is broken: see `giveWay.ts`. */
  clangs: number
  /** In which step it met the last of them. */
  clangedAt: number
  /** For how many steps it has kept away since it last flopped: see `outOfBreath.ts`. */
  panted: number
  /** How often it has run out of breath, and whether it still lies there. */
  flops: number
  isWinded: boolean
  /** How often it has cracked further, if it does. */
  cracks: number
  /** Where it has taken aim: the way there, one long. */
  aimX: number
  aimY: number
  /** How fast a blow still shoves it along while it goes on with what it does. */
  shoved?: number
  /** Steps for which a blow keeps it from doing anything. */
  stunSteps: number
  /** For how long nothing that rolls or burns by itself hits it again: see `bumpFoe`. */
  sparedSteps: number
  /** Steps for which it is held quite still, and does no harm. */
  heldSteps: number
  /** Something has hurt it since it was last at home. */
  isNicked: boolean
  /** Steps for which nothing can hurt it, and its touch does no harm. */
  safeSteps: number
  /** Steps for which it still burns, if it does. Then nothing is left of it. */
  alight: number
  /** It has ink in its jaws, and strews that in its next lunge. */
  isInked: boolean
  /** The next blow does nothing but break the ward. */
  isWarded: boolean
  /** The hero's gold that it has on it. */
  purse: number
  /** Whether a wall stopped it in its last step. */
  hitWall: boolean
  /** In flour, a step takes it two: this far it has yet to go in the second. */
  lag?: Readonly<{ x: number; y: number }> | null
  /** For how many steps it has waited for its turn to attack: see `turns.ts`. */
  waited: number
  /** For how many steps it still looks before it begins anything: see `sight.ts`. */
  looks: number
  /** For how many steps nobody has seen it, and its way to the hero then: see `seek.ts`. */
  unseen?: number
  seeks?: Seeking | null
  /** Where it belongs, if it has made itself at home nearer to the hero. */
  belongs?: Readonly<{ x: number; y: number }>
  /** It is a champion: see `champions/`. */
  reign: Reign | null
  /** It was made by Page One, and is worth nothing. */
  isCopy: boolean
  /** It lies there with its lights out, and neither does nor harms anything. */
  isAsleep: boolean
  /** For so many steps it only sees stars, and its touch does no harm. */
  dazedSteps: number
  /** It does something together with another: see `pairs/`. */
  bond: Bond | null
  /** How many attacks it has begun, if it takes turns with another. */
  turns: number
  /** The last one that it did by itself. */
  solo: string
  /** It is the last of its room, and takes it badly: see `candles/soreLoser.ts`. */
  isSore: boolean
  /** Who gets up again from it, and whether it has: see `candles/stubbornStub.ts`. */
  rises: FoeName | null
  hasRisen: boolean
  /** What it has fallen for last, and is on its guard against now. */
  wary: string
  /** What blows have taken from it lately, and its health by then: see `duet.ts`. */
  felt?: Readonly<{ lost: number; was: number }>
  /** What one of Huffkin and Treble knows of who is at its feet: see `duet.ts`. */
  crowd?: Crowd
  /** What a Tollcrab keeps in mind of what it does. */
  mind?: Mind
  /** What the Hundredwight does. It is never changed in place. */
  heft?: Heft
  /** What the Stenotaph is up to. It is never changed in place. */
  clerk?: Clerk
  /** What it has thought of, and brought along: see `ideas.ts`. */
  brings?: IdeaName | null
  /** It has done what it has thought of since it was last beaten: see `ideas.ts`. */
  hasTried?: boolean
  /** What the Eiderdowager has thought of, if she has: see `eiderdowagerIdeas.ts`. */
  idea?: Idea
  /** What the Tallboyar is like now. It is never changed in place. */
  tall?: Tall
  /** The lightning that a Rodomontade calls. It is never changed in place. */
  bolt?: Bolt | null
  /** What Nobody is up to. It is never changed in place. */
  hollow?: Hollow
  /** What the Notarantula reads out. It is never changed in place. */
  will?: Will
  /** Where the Bridegone runs, and what he drags behind him. It is never changed in place. */
  flight?: Flight
  /** What the Insomniarch hears. It is never changed in place. */
  vigil?: Vigil
  /** What the Butlerfly holds. It is never changed in place. */
  tray?: Tray
  /** What a Circumspect has measured. It is never changed in place. */
  span?: Span
  /** How often a Fortywink has landed on its way, and for how long it is still flat. */
  tumble?: Readonly<{ hops: number; squashed: number }>
  /** What the hunter is up to. It is never changed in place. */
  hunt?: Hunt
  /** And what it holds of the family's. It is never changed in place either. */
  hoard?: Hoard
  /** It is the lucky one: it runs, or fights as its kind does. See `lucky/`. */
  luck?: "runs" | "fights"
  /** How many things of theirs it has thrown that are still out. */
  out?: number
  /** The other one that it fought with has fallen, or never was there. */
  isAlone: boolean
}

/** What the hunter is after, as `hunter/` has made up its mind. */
export type Hunt = Readonly<{
  /** It is after the hero, or on its way to this place, to be off. */
  to: Readonly<{ x: number; y: number }> | null
  /** Whether it may take its own shape now. */
  mayTurn: boolean
  /** It has just seen the hero, and only stares. */
  notices?: boolean
  /** How strongly the gold draws it, from 0 to 1. */
  hunger: number
  /** Why it is off, if it is. It changes nothing, and is there to be seen. */
  goes?: GivesUp
}>

/**
 * Why the hunter lets go of a hero: it has lost the trail and its breath, a lord is next, the hero is after the lucky one, or has too
 * little gold on it.
 */
export type GivesUp = "lost" | "lord" | "lucky" | "poor"

/** Something beside its body that belongs to it, such as a claw. */
export type Part = Readonly<{
  box: Box
  /** Whether it hurts now who touches it. A blow at it hurts the foe. */
  hurts: boolean
  /** Unless it is hard: then blows go through it, and do nothing. */
  isHard?: boolean
}>

/** What a foe notices of a blow. */
export type Felt = Readonly<{
  kind: BlowKind
  direction: Direction
  /** What flew into it, if that was it. */
  look?: ShotLook
}>

/** One kind of foe. Speeds are in pixels per step. */
export type FoeKind = Readonly<{
  name: string
  /** What stands for it in the pictures of the rooms. */
  mark: string
  width: number
  height: number
  health: number
  /** Twice as heavy is thrown half as far. */
  weight: number
  /** What its strike takes from who touches it. At any other time a touch does nothing. */
  touch: number
  /** What it has beside its body now, by its mood, its attack and its steps. */
  parts?: (foe: Foe) => readonly Part[]
  /** Whether the touch of a lord does nothing now. All others only hurt as they strike. */
  isHarmless?: (foe: Foe) => boolean
  /** Whether only the parts of a lord do harm now, and its body doesn't. */
  isBodyHarmless?: (foe: Foe) => boolean
  /** What it hurts of the other foes now, as it doesn't look who is there. */
  tramples?: (foe: Foe) => Readonly<{
    box: Box
    damage: number
    /** If it is no box, but a line somewhere in it: the pieces of that. */
    pieces?: readonly Box[]
  }> | null
  /** What it leaves behind when it falls. */
  gold: number
  /** The doors are shut while one lives, and the run is won when the last falls. */
  isBoss?: boolean
  /** Its hall is a secret: the run goes on when it falls. */
  isSecret?: boolean
  /** There is nothing of it but its parts, and no blow meets it anywhere else. */
  isHollow?: boolean
  /** Only a candle at the gate brings it, whatever the family has met. */
  byCandle?: boolean
  /** It comes down into the room from so far above its place. */
  fallsIn?: number
  /** It has no weight in the air, and flies through platforms. */
  flies?: boolean
  /** It is fixed up there and always swings back, so nobody has to go after it. */
  hangs?: boolean
  /** It is tied to its place, and doesn't come to a hero out of sight. */
  stays?: boolean
  /** It sleeps, or guards its place, and comes only once all the others are gone. */
  comesLast?: boolean
  /** The part of its gold that a hero loses when this touches it. */
  steals?: number
  /** It likes to fight from afar: as it winds up it flies back from the hero this fast. */
  shies?: number
  /** It steals again and again. Others flee with what they have. */
  isGreedy?: boolean
  /** Its strike harms nobody, but helps the others: it needs no turn for it. */
  helps?: boolean
  /** Who comes along with it further from the start: see `company.ts`. */
  goesWith?: readonly FoeName[]
  /**
   * Who does the most together with it. If none of them is there, one of them is the
   * first to come along.
   */
  bestWith?: readonly FoeName[]
  /** Nobody of its kind comes along once so many are there. However many, if nothing is said. */
  enough?: number
  /** Who is never in the same cast of a room: the two would be too much at once. */
  apartFrom?: readonly FoeName[]
  /** It is tiny, and so many of them lie together: see `swarms.ts`. */
  swarm?: number
  /** All of its swarm strike at once, and don't take turns with others. */
  strikesTogether?: boolean
  /**
   * No two of this kind attack at once: they would ask for the same answer at two places. Nor
   * does another come along near one.
   */
  oneAtATime?: boolean
  /** Whether it can be fought where its feet are here. Everywhere, if nothing is said. */
  fits?: (grid: Grid, x: number, y: number) => boolean
  /** What it falls apart into. The room isn't clear until these fall too. */
  splitsInto?: Readonly<{ kind: FoeName; count: number }>
  /** Whether a blow that goes this way does nothing to it now. */
  guards?: (foe: Foe, run: Run, direction: Direction) => boolean
  /**
   * A blow that is the answer to what it does now: it counts in full, and no guard
   * stops it.
   */
  counter?: Readonly<{
    isMet: (foe: Foe, kind: BlowKind, isMighty: boolean) => boolean
    /** What becomes of the foe then, if it hasn't fallen. */
    answer: (foe: Foe, run: Run, kind: BlowKind, at?: Box) => void
  }>
  /** It is in flour. Tells whether it breathes that in, so that it is gone. */
  inhales?: (foe: Foe, run: Run) => boolean
  /** It is sewn to others, and all of them are too heavy. Tells whether a tug stirs them. */
  isTugged?: (foe: Foe, run: Run) => boolean
  /** How many times over a blow counts now. Once, if nothing is said. */
  softness?: (foe: Foe) => number
  /** How a lord lies open now, if it does: see `opening.ts`. */
  opening?: (foe: Foe, run: Run) => Opening | null
  /** What a blow that got through does beside hurting it. Its mood is still as it was. */
  onHit?: (foe: Foe, run: Run, direction: Direction) => void
  /** What a blow that has hit it does to it besides, as with nothing else. */
  feels?: (foe: Foe, run: Run, blow: Felt) => void
  /** How many times as much all hurts by now while it is there. Once, if nothing is said. */
  fury?: (foe: Foe) => number
  /** How long its moods last now, as a part of what they usually do. */
  pace?: (foe: Foe) => number
  /** Decides what it does in a step: its mood and its speed. */
  act: (foe: Foe, run: Run) => void
}>

/** What pulls down each foe that doesn't fly, in every step. */
export const FOE_GRAVITY = 1.2

/*
 * What foes have in common. A kind puts its `act` together from these.
 */

/** The foe in this room with that number, if it is still there. */
export const foeWith = (
  { rooms, at }: Run,
  id: number | null | undefined,
): Foe | undefined => rooms[at].foes.find((foe) => foe.id === id)

export const setMood = (foe: Foe, mood: Mood) => {
  foe.mood = mood
  foe.moodSteps = 0
  if (mood === "strike") foe.strikes += 1
}

/**
 * It has struck, and its touch does no harm any more: so it doesn't shoot on through
 * anybody, who would wonder why that didn't hurt.
 */
export const stopShort = (foe: Foe) => {
  foe.vx *= 0.7
  foe.vy *= 0.7
}

/** Nothing can hurt it now, nor in the next step. */
export const keepSafe = (foe: Foe) => {
  foe.safeSteps = Math.max(foe.safeSteps, 2)
}

/** Somebody has hit it, and it has never struck: for some that is enough of waiting. */
export const isProvoked = ({ isNicked, strikes }: Foe) =>
  isNicked && strikes === 0

export const turnToHero = (foe: Foe, { hero }: Run) => {
  foe.facing = hero.x < foe.x ? -1 : 1
}

/** The way to the middle of the hero, and how far it is. */
export const wayToHero = (foe: Foe, { hero }: Run) => {
  const x = hero.x - foe.x
  const y = hero.y - hero.height / 2 - (foe.y - foe.height / 2)
  // Never none, as others divide by it.
  return { x, y, distance: Math.hypot(x, y) || 1 }
}

/** Flies a way that is this long, slower as it gets there. */
export const flyBy = (
  foe: Foe,
  x: number,
  y: number,
  topSpeed: number,
  acceleration: number,
) => {
  const distance = Math.hypot(x, y) || 1
  const speed = Math.min(topSpeed, distance / 20)
  foe.vx += ((x / distance) * speed - foe.vx) * acceleration
  foe.vy += ((y / distance) * speed - foe.vy) * acceleration
}

/** Walks to and fro, and turns at walls and ledges. */
export const patrol = (foe: Foe, grid: Grid, speed: number) => {
  if (foe.hitWall || isLedgeAhead(foe, grid, foe.facing)) {
    foe.facing = foe.facing > 0 ? -1 : 1
  }
  foe.vx = foe.facing * speed
}

/** Turns to the hero if it is so near on its floor, also behind it. Tells whether it is. */
export const noticesHero = (foe: Foe, run: Run, reach: number): boolean => {
  const { facing } = foe
  turnToHero(foe, run)
  if (seesHeroAhead(foe, run, reach)) return true
  foe.facing = facing
  return false
}

/**
 * Whether the hero is before it, about as high as it is, with no wall between. It
 * sees up and down a slope too.
 */
export const seesHeroAhead = (foe: Foe, run: Run, reach: number): boolean => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const ahead = (hero.x - foe.x) * foe.facing
  if (ahead < 0 || ahead > reach) return false
  const floor = walkTo(grid, foe, hero.x) ?? foe.y
  if (hero.y < floor - foe.height || hero.y - hero.height > floor) return false
  if (floor !== foe.y) return true
  const [from, to] = [foe.x, hero.x].sort((a, b) => a - b)
  for (let x = from; x < to; x += CELL / 2) {
    if (isStoneAt(grid, x, foe.y - foe.height / 2)) return false
  }
  return true
}
