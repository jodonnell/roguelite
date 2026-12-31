import {
  type Body,
  type Box,
  createBody,
  type Direction,
  overlaps,
} from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { attackOf } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { type Stats, usualDamage } from "@/src/sim/stats"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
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
  /** What health those that it has hit had, in the same order. */
  healths?: number[]
}

export type Place = Readonly<{ x: number; y: number }>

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
  /** When to cast it, for one that does nothing at any other time. */
  when?: string
  /** For how many steps one has to hit foes for it, so to speak: see `effortOf`. */
  cost: number
  /** It can be cast while the hero still reels from a hurt, or uses its knack. */
  isReflex?: boolean
  /** Whether it has something to do that can't wait for another spell. */
  isDue?: (run: Run) => boolean
  /**
   * Where it would do some good if it were cast now, at the feet of whoever is there.
   * None says that it is better kept. This is shown, so it changes nothing.
   */
  aims: (run: Run) => readonly Place[]
  /** Casts it. Tells whether there was any use in it: otherwise it costs nothing. */
  cast: (run: Run) => boolean
  /** One step of what it has conjured. Tells whether that is still there. */
  step: (run: Run, thing: Conjured) => boolean
  /** The hero leaves the room, with some of what was conjured still there. */
  leave?: (run: Run) => void
  /** Looks at what has happened in a step, while the hero could cast it. */
  watch?: (run: Run) => void
}>

/** A spell in the hero's hands or on a lectern, and what was fought for it. */
export type HeldSpell = {
  name: SpellName
  effort: number
  /** How often it was cast in this room, if that wears it out. */
  cracks?: number
}

/** One of the hero's spells, if it has that. */
export const heldNamed = ({ spell, pocket }: Run, name: SpellName) =>
  [spell, pocket].find((held) => held?.name === name)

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
const mightOf = (stats: Stats) => {
  const damage = usualDamage(stats) * (attackOf(stats)?.usual ?? 1)
  return (damage * stats.cuts * PLAIN_SWING) / effortSteps(stats)
}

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

/** Whether any part of a foe that a blow can meet is in a box. */
export const isMet = (foe: Foe, box: Box) =>
  boxesOf(foe).some((part) => overlaps(box, part))

export const foeById = (run: Run, id: number | null): Foe | undefined =>
  foesHere(run).find((foe) => foe.id === id)

/** From this weight on, nothing is moved by a spell. */
const TOO_HEAVY = 5

/** Whether a foe stays where it is, whatever a spell does. So do champions. */
export const isSteady = (foe: Foe) =>
  kindOf(foe.kind).weight >= TOO_HEAVY || foe.reign !== null

/** Whether no stone is between two places. */
const isOpen = (
  grid: Grid,
  from: Readonly<{ x: number; y: number }>,
  to: Readonly<{ x: number; y: number }>,
) => {
  const [x, y] = [to.x - from.x, to.y - from.y]
  const count = Math.ceil(Math.hypot(x, y) / (CELL / 2))
  return Array.from({ length: count }, (_, i) => i / count).every(
    (part) => !isStoneAt(grid, from.x + x * part, from.y + y * part),
  )
}

const middleOf = ({ x, y, height }: Body) => ({ x, y: y - height / 2 })

/** All that can be hit and is seen from a body, the nearest first. */
export const foesInSight = (
  run: Run,
  from: Body,
  reach: number,
): readonly Foe[] => {
  const here = middleOf(from)
  const awayOf = (foe: Foe) => {
    const { x, y } = middleOf(foe)
    return Math.hypot(x - here.x, y - here.y)
  }
  const { grid } = run.rooms[run.at]
  return foesHere(run)
    .filter(
      (foe) =>
        foe.safeSteps === 0 &&
        awayOf(foe) < reach &&
        isOpen(grid, here, middleOf(foe)),
    )
    .toSorted((a, b) => awayOf(a) - awayOf(b))
}

/** The nearest foe that the hero looks at, or else the nearest of all. */
export const targetOf = (run: Run, reach: number): Foe | undefined => {
  const { hero } = run
  const seen = foesInSight(run, hero, reach)
  return seen.find(({ x }) => (x - hero.x) * hero.facing > 0) ?? seen[0]
}

/** Where these stand. */
export const placesOf = (bodies: readonly Body[]): readonly Place[] =>
  bodies.map(({ x, y }) => ({ x, y }))

/** For one that is meant for many: one is only worth it if nothing moves that. */
export const worthOf = (foes: readonly Foe[]): readonly Place[] =>
  foes.length > 1 || foes.some(isSteady) ? placesOf(foes) : []

/** For so many steps at least, a foe can do nothing. */
export const stun = (foe: Foe, steps: number) => {
  foe.stunSteps = Math.max(foe.stunSteps, steps)
}

/** It sees stars, and its touch does no harm. */
export const daze = (foe: Foe, steps: number) => {
  foe.dazedSteps = Math.max(foe.dazedSteps, steps)
}

/** Which way something is thrown from here. */
export const awayFrom = (x: number, other: number): Direction =>
  other < x ? -1 : 1

/** Stone is looked for in a box at points no farther apart than this. */
const LOOKS_EVERY = CELL / 4

/** Points from one end to the other, and none of them quite at an end. */
const pointsIn = (from: number, to: number): number[] => {
  const count = Math.ceil((to - from) / LOOKS_EVERY)
  const step = (to - from - 0.02) / count
  return Array.from({ length: count + 1 }, (_, i) => from + 0.01 + i * step)
}

/** Whether no stone is in a box, slopes and slanting ceilings included. */
export const isFree = (grid: Grid, { left, right, top, bottom }: Box) =>
  pointsIn(top, bottom).every((y) =>
    pointsIn(left, right).every((x) => !isStoneAt(grid, x, y)),
  )

/** Where the arrows point, or ahead: 0 is right, and it turns by way of down. */
export const aimOf = ({ hero: { held, facing } }: Run): number => {
  const down = Number(held.down) - Number(held.up)
  const right = Number(held.right) - Number(held.left)
  return Math.atan2(down, right || (down ? 0 : facing))
}

/** Lays a thing on its hero, and has it go where that goes. */
export const follow = (thing: Conjured, { hero }: Run) => {
  thing.x = hero.x
  thing.y = hero.y
  thing.wasX = hero.wasX
  thing.wasY = hero.wasY
  thing.facing = hero.facing
}
