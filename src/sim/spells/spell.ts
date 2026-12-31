import { type Body, createBody, type Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import type { SpellName } from "./index"

/** Something that a spell has put into the room, or around the hero. */
export type Conjured = Body & {
  spell: SpellName
  /** What it is now. Its spell says which there are. */
  look: string
  facing: Direction
  /** For how many steps it has been this. */
  age: number
  /** How hard it hits. */
  might: number
  /** How far it gets, or whatever else its spell has to measure. */
  reach: number
  /** Which way it goes: 0 is right, and it turns by way of down. */
  way: number
  /** The foe that it has to do with, by number. */
  foe: number | null
  /** The foes that it has hit already. */
  struck: number[]
  /** How often something has happened to it. */
  count: number
  /** The last swing of the hero that it has taken note of. */
  swing: number
}

/** What a found spell does, for whoever shows it. */
export type Deed =
  /** It is there to be found, or was taken. */
  | "found"
  | "taken"
  /** The hero has fought enough for it, has cast it, or can't yet. */
  | "ready"
  | "cast"
  | "failed"
  /** What was conjured is there, does what it is for, and is gone. */
  | "came"
  | "worked"
  | "struck"
  | "ended"

/** Something to cast that is found in a castle. */
export type Spell = Readonly<{
  name: string
  /** What it does, in one short line. */
  blurb: string
  /** For how many steps one has to hit foes for it, so to speak: see `effortOf`. */
  cost: number
  /** Casts it. Tells whether there was any use in it: otherwise it costs nothing. */
  cast: (run: Run) => boolean
  /** One step of what it has conjured. Tells whether that is still there. */
  step: (run: Run, thing: Conjured) => boolean
}>

/** A spell in the hero's hands or on a lectern, and what was fought for it. */
export type HeldSpell = { name: SpellName; effort: number }

/*
 * What spells have in common.
 */

const effortSteps = ({ windup, active, recovery }: Stats) =>
  windup + active + recovery

/** What one hit brings: as much as the blow took, so that quick blows bring less. */
export const effortOf = (stats: Stats) => effortSteps(stats) / stats.cuts

/** The swing that `mightOf` measures by takes this many steps. */
const PLAIN_SWING = 19

/**
 * How hard a spell hits: like a plain blow of a hero that is as strong and as fast.
 * So all that makes blows better is good for spells as well.
 */
const mightOf = (stats: Stats) =>
  (stats.damage * stats.cuts * PLAIN_SWING) / effortSteps(stats)

type Conjuring = Pick<Conjured, "spell" | "look" | "x" | "y"> &
  Partial<Conjured> &
  Readonly<{ width: number; height: number }>

export const conjure = (
  run: Run,
  { x, y, width, height, ...rest }: Conjuring,
): Conjured => {
  const thing: Conjured = {
    ...createBody(x, y, width, height),
    facing: run.hero.facing,
    age: 0,
    might: mightOf(run.stats),
    reach: 0,
    way: 0,
    foe: null,
    struck: [],
    count: 0,
    swing: run.hero.swings,
    ...rest,
  }
  run.conjured.push(thing)
  return thing
}

/** Says what a thing does, where its middle is. */
export const tell = (run: Run, thing: Conjured, deed: Deed) =>
  run.events.push({
    type: "spell",
    spell: thing.spell,
    deed,
    x: thing.x,
    y: thing.y - thing.height / 2,
    reach: thing.reach,
  })

/** It goes on as something else. */
export const become = (thing: Conjured, look: string) => {
  thing.look = look
  thing.age = 0
}

export const foesHere = (run: Run): readonly Foe[] => run.rooms[run.at].foes

/** Which way something is thrown from here. */
export const awayFrom = (x: number, other: number): Direction =>
  other < x ? -1 : 1
