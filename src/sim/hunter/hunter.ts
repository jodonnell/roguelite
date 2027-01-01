import type { Foe } from "@/src/sim/foes/foe"
import { isLuckyOne } from "@/src/sim/lucky/lucky"
import type { Room, Run } from "@/src/sim/state"

/*
 * One hunter goes through the castle for the whole run, and is always somewhere. It
 * smells gold: the more the hero carries, the sooner it comes.
 */

export type Hunter = {
  /** It itself, with its wounds, wherever it is. It is among the foes of the hero's room. */
  foe: Foe
  room: number
  /** It keeps a room or two away, or it is after the hero. */
  mood: "prowls" | "hunts"
  /** For how many steps it has been in this mood. */
  steps: number
  /** How much it wants to come, from 0 to 1. At 1 it comes. */
  appetite: number
  /** For how many steps the hero has been in one room with it. */
  here: number
  /** It has seen the hero since it is after it. */
  hasSeen: boolean
  /** For how many steps it has had no scent of the hero. */
  lost: number
  /** For how many steps nobody has hurt the other. */
  idle: number
  /** Its health as it came after the hero this time. */
  fresh: number
  /** Where it waits in the room that it is in, or flies to. */
  to: Readonly<{ x: number; y: number }> | null
  /** How often it has come after the hero, and how often that got away. */
  hunts: number
  shaken: number
  /** Somebody has called it with its bell, and it stays until that is settled. */
  isCalled: boolean
  /** Somebody walked in on it before it was hungry, and it leaves once it has had a taste. */
  isCurious: boolean
  /** It has felled the hero, and has taken its purse: see `hoard.ts`. */
  hasPurse: boolean
  /** Whether it was beaten. Then it is gone. */
  isBeaten: boolean
}

/** A purse of this much draws it half as strongly as it can be drawn. */
const HALF_FULL = 900

/** How strongly the gold of the hero draws it: from 0 for none, near 1 for a great deal. */
export const hungerFor = (gold: number): number => gold / (gold + HALF_FULL)

const STEPS_PER_MINUTE = 60 * 60
/** It takes about so many minutes to make up its mind, for no gold and for all there is. */
const MINUTES = [12, 0.7] as const

/** How long it takes until it comes again, in steps. */
export const patienceFor = (gold: number): number => {
  const [slow, quick] = MINUTES
  return slow * (quick / slow) ** hungerFor(gold) * STEPS_PER_MINUTE
}

/** The hunter, if it is in the castle and nobody has beaten it. */
export const hunterOf = ({ hunter }: Pick<Run, "hunter">): Hunter | null =>
  hunter && !hunter.isBeaten ? hunter : null

/** Whether it is in the room of the hero. */
export const isHere = (run: Pick<Run, "hunter" | "at">): boolean =>
  hunterOf(run)?.room === run.at

/** Whether it is in the room of the hero, and after that one. */
export const isHuntedHere = (run: Pick<Run, "hunter" | "at">): boolean =>
  isHere(run) && run.hunter?.mood === "hunts"

/** Whether a foe is the hunter, which belongs to no room. */
export const isHunter = ({ kind }: Pick<Foe, "kind">): boolean =>
  kind === "vespergilt"

/** Those who hold a room: all foes in it, but not those that only come by. */
export const holdersOf = ({ foes }: Pick<Room, "foes">): Foe[] =>
  foes.filter((foe) => !isHunter(foe) && !isLuckyOne(foe) && !foe.isTied)
