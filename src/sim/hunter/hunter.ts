import type { Foe, GivesUp } from "@/src/sim/foes/foe"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { isAfterLucky, isLuckyOne } from "@/src/sim/lucky/lucky"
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
  /** For how many steps it has been seen there since then. At first it only stares. */
  stared: number
  /** It has seen the hero since it is after it. */
  hasSeen: boolean
  /** For how many steps it has had no scent of the hero. */
  lost: number
  /** For how many steps nobody has hurt the other. */
  idle: number
  /** Where it waits in the room that it is in, or flies to. */
  to: Readonly<{ x: number; y: number }> | null
  /** How often it has come after the hero, and how often that got away. */
  hunts: number
  shaken: number
  /** Why it has given up, until it hunts again. */
  gaveUp: GivesUp | null
  /** Somebody has called it with its bell, and it stays until that is settled. */
  isCalled: boolean
  /** It has felled the hero, and has taken its purse: see `hoard.ts`. */
  hasPurse: boolean
  /** Whether it was beaten. Then it is gone. */
  isBeaten: boolean
}

/** A purse of this much draws it half as strongly as it can be drawn. */
const HALF_FULL = 900

/** How strongly the gold of the hero draws it: from 0 for none, near 1 for a great deal. */
export const hungerFor = (gold: number): number => gold / (gold + HALF_FULL)

/** So long after it has lost the hero from its sight, it gives up. */
export const LOSES_AFTER = 7 * STEPS_PER_SECOND

/**
 * How wide open its eyes are for the hero, from 1 to 0. They close once the hero is out
 * of its room, and when they are shut it has lost the trail.
 */
export const sightOf = (run: Pick<Run, "hunter">): number => {
  const hunter = hunterOf(run)
  if (hunter?.mood !== "hunts") return 0
  return Math.max(0, 1 - hunter.lost / LOSES_AFTER)
}

const STEPS_PER_MINUTE = 60 * 60
/** It takes about so many minutes to make up its mind, for no gold and for all there is. */
const MINUTES = [12, 0.7] as const

/** How long it takes until it comes again, in steps. */
export const patienceFor = (gold: number): number => {
  const [slow, quick] = MINUTES
  return slow * (quick / slow) ** hungerFor(gold) * STEPS_PER_MINUTE
}

/**
 * With less gold than this, nobody is worth its while: it neither comes, nor minds who walks
 * in on it. It is what one would go home with.
 */
export const WORTH_IT = 300
export const isWorthIt = ({ gold }: Pick<Run, "gold">): boolean =>
  gold >= WORTH_IT

/** The hunter, if it is in the castle and nobody has beaten it. */
export const hunterOf = ({ hunter }: Pick<Run, "hunter">): Hunter | null =>
  hunter && !hunter.isBeaten ? hunter : null

/** Why it wants nothing of the hero now. */
export const whyItGoes = (
  run: Pick<Run, "hunter" | "lucky" | "gold">,
): GivesUp => {
  if (isAfterLucky(run)) return "lucky"
  return run.hunter?.gaveUp ?? (isWorthIt(run) ? "lost" : "poor")
}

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
  foes.filter((foe) => !isHunter(foe) && !isLuckyOne(foe))
