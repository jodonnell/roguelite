import { clamp } from "@/src/sim/between"
import type { Foe, Mood } from "@/src/sim/foes/foe"
import { kindOf } from "@/src/sim/stepFoes"

/*
 * How a monster takes a blow: how far it is thrown out of its pose and swings back, and
 * what its face does. What it has of its own is in its own file: which parts fly where, and
 * which numbers it takes from here. How a blow presses all of it is in `blows/body.ts`.
 *
 * One that only names what flies where says so with `winces` in its glass, and the figure
 * does the rest. Lords do that too, and swing to and fro by `flung`. One that mixes it with
 * what it does otherwise, and goes by its health, asks `flinchOf` in `stirs`.
 */

/** The numbers by which a monster takes a blow. Its steps count from 1, as the blow lands. */
type Takes = Readonly<{
  /** How far it gets in its first steps, before it is thrown all the way. */
  rises?: readonly number[]
  /** How far out it still is so many steps after that: below 0 it is over on the other side. */
  returns: (steps: number) => number
  /** From this step on it is itself again. */
  lasts: number
  /** Its eyes are shut until the first of these steps, and wide open until the second. */
  face: readonly [shut: number, wide: number]
  /** So much of it is seen in an attack, which has to be read. */
  inAttack: Readonly<{ windup: number; strike: number }>
}>
/** Those of one that is told of each blow by its figure. */
export type TakesTold = Takes &
  Readonly<{
    /** How hard a small blow is. Any other is 1. */
    small: number
    /** It is seen in its limbs while the blow still stops the game, and as it falls apart. */
    isAtOnce: boolean
  }>
/** Those of one that finds out by its health. */
export type TakesNoticed = Takes &
  Readonly<{
    /** How hard a loss is, and of which part of all: 0 if it is no blow to it, up to 1. */
    hardness: (lost: number, part: number) => number
    /** For so many steps the next blow is nothing new to it. */
    busy?: number
  }>

/** To and fro and less and less, by so much in each step, and fading in about so many. */
const swinging = (pace: number, fades: number) => (steps: number) =>
  Math.cos(steps * pace) * Math.exp(-steps / fades)

/** It is thrown all the way at once, and only comes back. */
export const LIMP: TakesTold = {
  small: 0.55,
  isAtOnce: true,
  returns: (steps) => Math.max(0, 1 - steps / 20) ** 1.5,
  lasts: 21,
  face: [12, 12],
  inAttack: { windup: 0.3, strike: 0.3 },
}
/** As a lord does: a little later and further, so that it is seen beside the flash. */
export const LORDLY: TakesTold = {
  small: 0.4,
  isAtOnce: false,
  rises: [0, 0.85],
  // Then it stands still, and what hangs on it does so a little later.
  returns: (steps) => (steps < 43 ? 1.7 * swinging(0.34, 9)(steps) : 0),
  lasts: 52,
  face: [12, 12],
  inAttack: { windup: 0.7, strike: 0.7 },
}
/** It swings back at once and too far, for long, and only a strike keeps it from that. */
export const SPRINGY: TakesNoticed = {
  hardness: (_, part) => (part > 0.03 ? clamp(part / 0.22, 0.55, 1) : 0),
  returns: swinging(0.34, 9),
  lasts: 34,
  face: [19, 19],
  inAttack: { windup: 1, strike: 0 },
}
/** It gives way a little later, and soon stands again. */
export const STIFF: TakesNoticed = {
  hardness: (_, part) =>
    part > 0.05 ? Math.min(1, 0.45 + (0.55 * part) / 0.16) : 0,
  busy: 7,
  rises: [0.6, 1],
  returns: swinging(0.3, 7),
  lasts: 42,
  face: [9, 19],
  inAttack: { windup: 0.3, strike: 0.3 },
}
/** It goes out slowly and comes back slowly, as far from every blow. */
export const SLACK: TakesNoticed = {
  hardness: (lost) => (lost >= 2 ? 1 : 0),
  rises: [1 / 3, 2 / 3],
  returns: swinging(0.17, 7),
  lasts: 26,
  face: [8, 27],
  inAttack: { windup: 0.35, strike: 0 },
}

export type Blow = Readonly<{
  /** When it landed. */
  at: number
  hard: number
  /** 1 if it throws the monster the way that it looks, and -1 if it hit it in its face. */
  away: number
}>

/**
 * How far a blow throws it now, or what comes so many steps later: 1 the way that it looks,
 * and -1 back.
 */
export type Flung = (later?: number) => number

export type Flinch = Readonly<{
  /** In steps, from 1 on. */
  age: number
  /** How hard the blow was, from 0 to 1, and less in an attack. */
  hard: number
  away: number
  /** How far it is thrown out of its pose now: 1 at most, and below 0 on its way back. */
  much: number
  /** The same for what comes so many steps later. */
  muchLater: (steps: number) => number
  flung: Flung
  /** From 1 down to 0, without any swing. */
  left: number
}>

const shownIn = ({ inAttack }: Takes, mood: Mood): number =>
  mood === "windup" || mood === "strike" ? inAttack[mood] : 1

/** What is left of a blow now, if anything is, for who knows of it. */
export const flinchFrom = (
  takes: Takes,
  blow: Blow,
  time: number,
  mood: Mood,
): Flinch | null => {
  const { rises = [], returns, lasts } = takes
  const age = time - blow.at + 1
  const hard = blow.hard * shownIn(takes, mood)
  if (age >= lasts || hard === 0) return null
  const muchLater = (steps: number) => {
    const since = age - steps
    if (since <= 0) return 0
    return hard * (rises[since - 1] ?? returns(since - 1 - rises.length))
  }
  const left = hard * (1 - age / lasts)
  return {
    age,
    hard,
    away: blow.away,
    much: muchLater(0),
    muchLater,
    flung: (later = 0) => blow.away * muchLater(later),
    left,
  }
}

/** What its face does about a blow. That of an attack stays as it is. */
export const faceFrom = (
  takes: Takes,
  blow: Blow,
  time: number,
  mood: Mood,
): "shut" | "wide" | undefined => {
  const age = time - blow.at + 1
  const [shut, wide] = takes.face
  if (age >= wide || shownIn(takes, mood) < 1) return undefined
  return age < shut ? "shut" : "wide"
}

/** So soon after one blow, the next one is taken worse. */
const SOON = 70

type Felt = {
  takes: TakesNoticed
  health: number
  /** When it was looked at last. */
  time: number
  blow: Blow
  inARow: number
}
const felt = new WeakMap<Foe, Felt>()

/**
 * What a monster still feels of its last blow, if anything. It finds out about that by its
 * health, so it is to be asked for once in every step.
 */
export const flinchOf = (
  foe: Foe,
  time: number,
  takes: TakesNoticed,
): Flinch | null => {
  const { health, mood } = foe
  let own = felt.get(foe)
  if (!own) {
    const blow = { at: -Infinity, hard: 0, away: -1 }
    own = { takes, health, time, blow, inARow: 0 }
    felt.set(foe, own)
  }
  const lost = own.health - health
  const hard = takes.hardness(lost, lost / kindOf(foe.kind).health)
  const since = time - own.blow.at
  if (hard > 0 && since > (takes.busy ?? 0)) {
    own.inARow = since < SOON ? own.inARow + 1 : 1
    own.blow = { at: time, hard, away: foe.vx * foe.facing > 0 ? 1 : -1 }
  }
  own.health = health
  own.time = time
  return flinchFrom(takes, own.blow, time, mood)
}

/** What its face does about that. */
export const winceOf = (foe: Foe): "shut" | "wide" | undefined => {
  const own = felt.get(foe)
  return own && faceFrom(own.takes, own.blow, own.time, foe.mood)
}

/** How many blows have come one after the other. */
export const blowsInARow = (foe: Foe): number => felt.get(foe)?.inARow ?? 0

/** Once up and down again, like something that was thrown, within so many steps. */
export const toss = ({ age, hard }: Flinch, steps: number): number =>
  age < steps ? hard * Math.sin((Math.PI * age) / steps) : 0

/** How something rings or rattles on it, with so much turning for each step. */
export const rattle = ({ age, hard }: Flinch, fast: number): number =>
  hard * Math.exp(-(age - 1) / 8) * Math.sin(age * fast)

/** The pose and the look of who can do nothing but feel a blow: "idle hurt". */
export const HURT = "hurt"

/** A blow has just stopped it, in the rules too. */
export const isReeling = ({ mood, stunSteps, isAsleep }: Foe): boolean =>
  mood === "idle" && stunSteps > 0 && !isAsleep
