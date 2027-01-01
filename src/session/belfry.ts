import type { Ancestor } from "@/src/sim/legacy"
import { isLost, remembered, sinceLastWin } from "@/src/sim/remembered"

/*
 * The end of it all, in the belfry: whom the family has lost on the way, and what it
 * was for. The first time it takes a minute and more. Later wins only tell of those
 * who went since the last one. A press goes on to what comes next.
 */

export type Beat = Readonly<{
  what:
    /** The one who has won comes up in the dark. */
    | "stair"
    /** There is a great bell of glass, with a pane for everybody. */
    | "bell"
    /** One who was lost is remembered, and the pane lights up. */
    | "told"
    /** All the others, one after the other. */
    | "others"
    /** The last pane. */
    | "last"
    /** All of it is alight. */
    | "lamp"
    /** It is seen from outside, and the castle stands as it once did. */
    | "outside"
    /** They come home by its light. */
    | "road"
    /** And then? */
    | "awake"
  from: number
  to: number
  /** Which of those it tells of it is about. */
  one?: number
}>

export type Tale = Readonly<{
  isFirst: boolean
  /** Who has won. */
  winner: Ancestor
  /** Those who were lost since the last win, in two lots. */
  told: readonly Ancestor[]
  others: readonly Ancestor[]
  beats: readonly Beat[]
  /** It stays there after that, until somebody goes on. */
  ends: number
}>

/** It tells of so many at most, one by one. */
export const TELLS_MOST = 4
const TELLS_LATER = 2

/** How many steps each part of it takes, the first time and later. */
const FIRST = {
  stair: 330,
  bell: 300,
  told: 330,
  last: 330,
  lamp: 300,
  outside: 360,
  awake: 480,
} as const
const LATER = {
  stair: 0,
  bell: 150,
  told: 290,
  last: 250,
  lamp: 0,
  outside: 200,
  awake: 300,
} as const
/** One after the other, and faster if there are many. */
const OTHERS = { each: 42, most: 660 }
const ROAD = { least: 560, each: 26, most: 900 }
const ROAD_LATER = { least: 330, each: 20, most: 460 }

/** A press counts again so long after the last. */
const SETTLES = 24
/** So much of the last part is always seen. */
export const LAST_SEEN = 150

const between = (
  { least, each, most }: Record<"least" | "each" | "most", number>,
  count: number,
) => Math.min(most, least + each * count)

/** What is told to a family whose last ringer has just won. */
export const taleOf = (family: readonly Ancestor[]): Tale => {
  const fresh = sinceLastWin(family)
  const winner = family[family.length - 1]
  const isFirst = family.filter(({ hasWon }) => hasWon).length === 1
  const lasts = isFirst ? FIRST : LATER
  const told = remembered(fresh, isFirst ? TELLS_MOST : TELLS_LATER)
  const others = fresh.filter((one) => isLost(one) && !told.includes(one))
  const walking = told.length + others.length
  const parts: readonly (readonly [Beat["what"], number, number?])[] = [
    ["stair", lasts.stair],
    ["bell", lasts.bell],
    ...told.map((_, i) => ["told", lasts.told, i] as const),
    ["others", Math.min(OTHERS.most, others.length * OTHERS.each)],
    ["last", lasts.last],
    ["lamp", lasts.lamp],
    ["outside", lasts.outside],
    ["road", walking && between(isFirst ? ROAD : ROAD_LATER, walking)],
    ["awake", lasts.awake],
  ]
  const beats: Beat[] = []
  let from = 0
  for (const [what, steps, one] of parts) {
    if (steps === 0) continue
    beats.push({ what, from, to: from + steps, one })
    from += steps
  }
  return { isFirst, winner, told, others, beats, ends: from }
}

/** The part that is told in this step. */
export const beatAt = ({ beats }: Tale, steps: number): Beat =>
  beats.findLast(({ from }) => steps >= from) ?? beats[0]

/** So long a light is on its way to its pane. */
export const FLIES = 46

/** In which step the light of each who was lost comes to its pane. */
export const arrivalsOf = ({
  beats,
  told,
  others,
}: Tale): ReadonlyMap<Ancestor, number> => {
  const found = new Map<Ancestor, number>()
  for (const { what, one, to } of beats) {
    if (what === "told" && one !== undefined) found.set(told[one], to - 4)
  }
  const rest = beats.find(({ what }) => what === "others")
  if (!rest) return found
  const span = rest.to - rest.from - FLIES - 10
  others.forEach((who, i) => {
    const part = (i + 1) / others.length
    found.set(who, Math.round(rest.from + FLIES + span * part))
  })
  return found
}

/** Whether it is seen from outside by now. */
export const isOutside = (tale: Tale, steps: number): boolean => {
  const first = tale.beats.find(({ what }) => what === "outside")
  return !!first && steps >= first.from
}

/**
 * Where a press leads, so many steps after the one before it: to the next part, or
 * away from here, for which it is null.
 */
export const hurryOn = (
  tale: Tale,
  steps: number,
  since: number,
): number | null => {
  const { from } = beatAt(tale, steps)
  const next = tale.beats.find((beat) => beat.from > from)
  if (!next) return steps - from >= LAST_SEEN ? null : steps
  return since >= SETTLES ? next.from : steps
}
