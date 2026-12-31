import type { Direction } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import type { Gift } from "./gifts/gift"
import type { HappeningName } from "./index"

/** All who take part in what happens, and what they bring. */
export type ActorLook =
  | "pillowcase"
  | "wardrobe"
  | "armchair"
  | "lamp"
  | "stool"
  | "vicar"
  | "salt"
  | "pepper"
  | "dancer"
  | "musicBox"
  | "cakeTable"
  | "bear"
  | "duck"
  | "chair"
  | "easel"
  | "sevenYears"
  | "gavel"
  | "vase"
  | "lot"
  | "pig"
  | "heap"
  | "hatstand"
  | "parcel"
  | "glove"
  | "rightGlove"
  | "mark"
  | "cloth"
  | "foe"

/** Somebody or something that is there for a while. Nobody runs into it. */
export type Actor = {
  look: ActorLook
  /** The middle of its feet. */
  x: number
  y: number
  wasX: number
  wasY: number
  facing: Direction
  /** What it is doing, in a word of its own, and for how many steps. */
  does: string
  steps: number
  /** Which foe it is, if it was one. */
  foe?: FoeName
}

/** An even piece of floor, and the best place on it for what happens there. */
export type Floor = Readonly<{
  left: number
  right: number
  x: number
  y: number
}>

/** Something odd that goes on in a room. */
export type Scene = Floor & {
  name: HappeningName
  room: number
  /** Where it has got to, in a word of its own, and for how many steps. */
  part: string
  steps: number
  /** It still wants something. Once it doesn't, those who are left only stand there. */
  isOpen: boolean
  actors: Actor[]
  /** All that it has to count. */
  counts: Record<string, number>
  /** What is said now, by which of the actors, and for how many steps it was. */
  says: { who: number; text: string; steps: number } | null
}

/** How something came out, and whose doing that was. */
type Came = Readonly<{ what: string; who: string }>

/** What the family knows of such things. It is handed down with the gold. */
export type Lore = {
  /** What happened in the last castle. */
  last: HappeningName[]
  seen: Partial<Record<HappeningName, number>>
  came: Partial<Record<HappeningName, Came>>
  /** What is still owed to a pig, and who has borrowed it. */
  debt: number
  debtor: string
  /** How many years of bad luck have been given a home. */
  homes: number
}

/** Something that is to happen once so many rooms were won. */
export type Planned = Readonly<{ name: HappeningName; after: number }>

/** All that a run has to remember of it. */
export type Happenings = {
  random: number
  lore: Lore
  planned: Planned[]
  scene: Scene | null
  /** For how many steps there has been peace in this room. */
  peace: number
  /** What came of it, until the hero falls. */
  gifts: Gift[]
  /** What has happened in this castle. */
  past: HappeningName[]
}

/**
 * A small thing that happens in a room that is won. It asks for something by plain
 * moves. Whoever goes on loses nothing.
 */
export type Happening = Readonly<{
  title: string
  /** How many cells of even floor it takes. */
  needs: number
  /** Whether there is anything in it for this run. */
  isFor?: (run: Run) => boolean
  /** Where it is, if it doesn't wait for peace: null as long as it can't be. */
  finds?: (run: Run) => Floor | null
  /** It never comes by chance, but because of something that was done. */
  isCalled?: (lore: Lore) => boolean
  /** Whether it has something to add to what happened in an earlier castle. */
  goesOn?: (lore: Lore) => boolean
  /** Puts everybody in their places. */
  open: (run: Run, scene: Scene) => void
  /** Goes on by a step. */
  step: (run: Run, scene: Scene) => void
}>
