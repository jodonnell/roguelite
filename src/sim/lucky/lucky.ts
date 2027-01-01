import type { Foe } from "@/src/sim/foes/foe"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { natureOf } from "@/src/sim/stepFoes"
import type { Hat } from "./luck"
import type { Hop, Spot } from "./ways"

/*
 * The lucky one of this run. Like the hunter it belongs to no room, and is among the
 * foes of one only while the hero is there.
 */

export type LuckyMood =
  /** It is somewhere, and the next good room that the hero comes into is where. */
  | "hides"
  | "struts"
  | "gasps"
  | "flees"
  /** It has no breath left, or no way. */
  | "pants"
  | "fights"
  | "beaten"

/** What it can be heard saying. Which words these are is up to the drawing. */
export type Saying =
  | "struts"
  | "gasps"
  | "again"
  | "runs"
  | "stumbles"
  | "ouch"
  | "waits"
  | "shouts"
  | "cornered"
  | "blind"
  | "triumphs"

export type Lucky = {
  foe: Foe
  /** In which room it is. If it hides: the last room that it had a look at. */
  room: number
  mood: LuckyMood
  /** For how many steps it has been in this mood. */
  steps: number
  hats: readonly Hat[]
  isClaim: boolean
  /** What it still has of the gold, and what it had at first. */
  gold: number
  had: number
  /** What nobody has picked up yet of the gold that was the family's. */
  due: number
  /** From numbers of its own, so that the castle is the same without it. */
  random: number
  /** How often it has met the hero. */
  meetings: number
  /** For how many more steps it can run, and through how many doors. */
  breath: number
  doors: number
  /** How many more rooms with others in it, it dares to run through. */
  crowds: number
  /** The rooms that it ran through, the last one last. */
  trail: readonly number[]
  /** What is left of its way in this room, and where the first hop of it began. */
  path: readonly Hop[]
  from: Spot
  /** For how many steps it has been on that hop. */
  done: number
  /** The door at the end of the way, by its number, or null if it ends here. */
  door: number | null
  /** For how many steps it lies on its face, or stands and looks back. */
  downSteps: number
  waitSteps: number
  /** For how many steps fear makes it faster. */
  spurtSteps: number
  /** After so many more steps it stumbles. */
  sureSteps: number
  /** It has no breath left, and this is the last of its way. */
  isSpent: boolean
  /** Its health a step ago, and all that it can have. */
  health: number
  whole: number
  /** How often a hat has slipped over its eyes, and for how many more steps it sits there. */
  slips: number
  blindSteps: number
  /** The last thing it said, and how long ago. `pick` chooses among the words. */
  says: Readonly<{ what: Saying; pick: number; step: number }> | null
}

/** Whether a foe is the lucky one, which belongs to no room. */
export const isLuckyOne = ({ luck }: Pick<Foe, "luck">): boolean =>
  luck !== undefined

/** Whether it runs, or is out of its mind: then it harms nobody, and nobody can fell it. */
export const isOnTheRun = ({ luck }: Pick<Foe, "luck">): boolean =>
  luck === "runs"

/** The lucky one, if it is in the room of the hero. */
export const luckyHere = ({ lucky, at }: Pick<Run, "lucky" | "at">) =>
  lucky &&
  lucky.room === at &&
  lucky.mood !== "hides" &&
  lucky.mood !== "beaten"
    ? lucky
    : null

/** Nobody hangs about forever after one that got away. */
const CHASE = 60 * STEPS_PER_SECOND
const IN_A_CHASE: readonly LuckyMood[] = ["gasps", "flees", "pants", "fights"]

/** Whether the hero is after it. One chase at a time is enough. */
export const isAfterLucky = ({ lucky }: Pick<Run, "lucky">): boolean =>
  !!lucky && IN_A_CHASE.includes(lucky.mood) && lucky.steps < CHASE

/**
 * What a blow of this strength leaves of a foe's health. Blows in a chase count, but
 * they leave the lucky one as much as others of its kind have, for the fight at its end.
 */
export const healthAfter = (foe: Foe, loss: number): number => {
  const left = foe.health - loss
  if (!isOnTheRun(foe)) return left
  return Math.max(left, Math.min(foe.health, natureOf(foe).health))
}
