import type { Foe } from "./foe"

/*
 * When the Tollcrab does what in a wind-up. The rules and whoever draws it go by the same
 * beats, and so its last sign is always just as long before the blow.
 */

/** For so many steps it warns, before it has cracked. */
export const WARNS = {
  toll: 76,
  clap: 82,
  scuttle: 68,
  peal: 64,
  clapper: 70,
  clapperAgain: 48,
  swing: 78,
  hang: 54,
  drop: 50,
  nip: 60,
  nipAgain: 46,
  pounce: 62,
  pounceAgain: 46,
  pull: 72,
  guest: 74,
  fetch: 32,
} as const

/** Its wind-ups take this part of that, after so many cracks. */
export const PACES: readonly number[] = [1, 0.9, 0.85]

/** It only starts, before it gathers. */
const STARTS = 8
/** So long before it lets go it gives its last sign. */
export const LAST_SIGN = 12
/** This part of what is between those two it takes to gather. */
const GATHERS = 0.62

type Which = Pick<Foe, "attack" | "cracks">
/** How long this wind-up of it is, in steps. */
export const warningOf = ({ attack, cracks }: Which): number =>
  Math.ceil((WARNS[attack as keyof typeof WARNS] ?? 60) * PACES[cracks])

/** What it is about in a wind-up, in this order. */
export type Beat = "starts" | "gathers" | "holds" | "last"

/** In which step of a wind-up each beat of it begins. */
export const beatsOf = (foe: Which): Readonly<Record<Beat, number>> => {
  const last = warningOf(foe) - LAST_SIGN
  const holds = Math.round(STARTS + (last - STARTS) * GATHERS)
  return { starts: 0, gathers: STARTS, holds, last }
}

export const beatOf = (foe: Foe): Beat => {
  const { gathers, holds, last } = beatsOf(foe)
  const { moodSteps } = foe
  if (moodSteps >= last) return "last"
  if (moodSteps >= holds) return "holds"
  return moodSteps >= gathers ? "gathers" : "starts"
}

/** How much of a beat has gone by, from 0 to 1. */
export const partOf = (foe: Foe, beat: Beat): number => {
  const beats = beatsOf(foe)
  const ends = {
    starts: beats.gathers,
    gathers: beats.holds,
    holds: beats.last,
    last: beats.last + LAST_SIGN,
  }
  const part = (foe.moodSteps - beats[beat]) / (ends[beat] - beats[beat])
  return Math.max(0, Math.min(1, part))
}
