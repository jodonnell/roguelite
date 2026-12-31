import type { Note } from "../strings/player"
import type { GroupName } from "../strings/orchestra"

/*
 * How music is written down here: nothing but strings, in lines. Beats are counted from
 * the start of a piece, and it is so slow that one lasts more than a second.
 */

type How = Omit<Note, "at" | "seconds" | "pitch" | "loud">

/**
 * From which beat, which note, for how many beats, and how loud it is at even times
 * from its start to its end: a long note is never still.
 */
export type Written = readonly [
  beat: number,
  note: string,
  beats: number,
  loud: readonly number[],
  how?: How,
]

export type Line = Readonly<{
  group: GroupName
  /** How loud it is next to the others. */
  level: number
  /** Before these beats the player breathes in. */
  breaths?: readonly number[]
  notes: readonly Written[]
}>

/** What the lowest voices hold from a beat on: also what a fight stands on. */
type Ground = readonly (readonly [beat: number, note: string])[]

export type Music = Readonly<{
  /** Beats in a minute. */
  pace: number
  /** How much of it echoes, where 1 is as if one sat far back. */
  far: number
  lines: Readonly<Record<string, Line>>
  /** Tones under all of it, more felt than heard. */
  deep: readonly Written[]
  ground: Ground
}>

/** The bow goes on, and only the finger moves. */
export const bound: How = { isBound: true }
/** The same, with a slide that is heard, for so many seconds. */
export const slid = (slides: number, more: How = {}): How => ({
  slides,
  isBound: true,
  ...more,
})
/** It comes out of nothing. */
export const soft: How = { bites: 1.4, trembles: 0.35, lifts: 1 }
/** It goes back into nothing. */
export const dying: How = { isBound: true, lifts: 1.1 }
/** A short push of the bow. */
const PUSH: How = { bites: 0.045, lifts: 0.12, trembles: 0.3 }

/** A push of the bow, and louder on each other beat. `half` counts half beats. */
export const push = (half: number, note: string, loud: number): Written => {
  const heavy = loud * (half % 4 === 0 ? 1.35 : half % 2 ? 0.8 : 1)
  const fades = [heavy, heavy * 0.85, heavy * 0.5]
  return [half / 2, note, 0.36, fades, PUSH]
}

/** Pushes on one note after the other, as loud as the way over these beats says. */
export const pushes = (
  spans: readonly (readonly [from: number, to: number, note: string])[],
  way: readonly (readonly [beat: number, loud: number])[],
): Written[] =>
  spans.flatMap(([from, to, note]) =>
    Array.from({ length: (to - from) * 2 }, (_, i) => {
      const half = from * 2 + i
      return push(half, note, onTheWay(way, half / 2))
    }),
  )

const onTheWay = (way: Parameters<typeof pushes>[1], beat: number) => {
  const next = way.findIndex(([at]) => at >= beat)
  if (next <= 0) return way.at(next)![1]
  const [[from, before], [to, after]] = [way[next - 1], way[next]]
  return before + ((after - before) * (beat - from)) / (to - from)
}
