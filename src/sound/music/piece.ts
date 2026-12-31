import { pitchOf } from "../scale"
import type { Stage } from "./stage"

/*
 * How music is written down here. A bar has sixteen steps, and the snare is on the
 * fifth and the thirteenth of them. A piece has eight bars of chords, over which all
 * of its hooks and basses fit, and says what is played over them in each phase.
 */

export const STEPS = 16
export const BARS = 8
/** How long it takes to fall apart. */
export const APART_STEPS = 26

/**
 * What the music is at. It is calm where nobody fights, holds its breath before a
 * drop, and gets bright where a room is won. When the hero falls, it falls apart.
 */
export type Phase = "calm" | "break" | "drop" | "bright" | "apart"

export type Mood = Readonly<{
  phase: Phase
  /** How hard the fight is, from 0 to 1. */
  force: number
  /** How much color the room has, from 0 to 1. */
  color: number
  /** How often the fight has turned: a boss has more than one drop. */
  turn: number
}>

/** One step that is being played. */
export type Moment = Readonly<{
  mood: Mood
  /** Which bar of the piece it is, and which step of that. */
  bar: number
  step: number
  /** How many steps this phase has gone on for. */
  past: number
  /** How many are left of a break, or until it has fallen apart, with this one. */
  left: number
  /** The seconds that a step lasts. */
  pace: number
}>

export type Part = Readonly<{
  name: string
  /** How loud it is, from 0 to 1, by the mood of the bar. */
  heard: (mood: Mood) => number
  /** Plays what begins at this step, if anything does. */
  play: (stage: Stage, at: number, moment: Moment, loud: number) => void
}>

export type Piece = Readonly<{
  /** The seconds that a step lasts. */
  pace: number
  /** Every other step comes later by this part of one. */
  swing: number
  /** For how many bars it wakes up: until then the room has less color for it. */
  dawns?: number
  /** The tune that one hums afterwards, in eighths. */
  hook: Line
  /** Four notes for each bar, from the lowest up. */
  chords: readonly (readonly [string, string, string, string])[]
  parts: readonly Part[]
}>

/**
 * Eight bars, in marks that all last equally long. "D5" begins a note, "-" holds it
 * and "." is silence.
 */
export type Line = readonly string[]

type Note = Readonly<{ pitch: number; steps: number }>

const read = new WeakMap<Line, ReadonlyMap<number, Note>>()
const notesOf = (line: Line): ReadonlyMap<number, Note> => {
  const known = read.get(line)
  if (known) return known
  const notes = new Map<number, Note>()
  const marks = line.flatMap((bar) => {
    const inBar = bar.split(" ")
    return inBar.map((mark) => ({ mark, steps: STEPS / inBar.length }))
  })
  let place = 0
  let begun: { place: number; pitch: number } | null = null
  for (const { mark, steps } of marks) {
    if (mark !== "-") begun = null
    if (mark !== "-" && mark !== ".") begun = { place, pitch: pitchOf(mark) }
    place += steps
    if (begun) {
      const { pitch, place: from } = begun
      notes.set(from, { pitch, steps: place - from })
    }
  }
  read.set(line, notes)
  return notes
}

/** The note of a line that begins at this step, and for how many it is held. */
export const noteAt = (
  line: Line,
  { bar, step }: Pick<Moment, "bar" | "step">,
): Note | null => notesOf(line).get((bar % line.length) * STEPS + step) ?? null

/** Silent up to one value, then louder and louder up to another. */
export const between =
  (from: number, to: number) =>
  (value: number): number =>
    Math.max(0, Math.min(1, (value - from) / (to - from)))
