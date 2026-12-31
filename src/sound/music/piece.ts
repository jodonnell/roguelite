import { pitchOf } from "../scale"
import type { Stage } from "./stage"

/*
 * How music is written down here. A bar has sixteen steps, in four slow beats. A piece is one long page of bars, and all that is ever played in
 * it is written over the same page: so whoever joins in at any bar is in the right place.
 */

export const STEPS = 16
/** How long the last words take when the hero falls. */
export const APART_STEPS = 14

/**
 * What the music is at. It is calm in a room that is lost, gets heavier when somebody
 * fights in it, though never faster, and warm where a room is won. When the hero
 * falls, it comes apart.
 */
export type Phase = "calm" | "fight" | "won" | "apart"

export type Mood = Readonly<{
  phase: Phase
  /** How hard the fight is, from 0 to 1. */
  force: number
  /** How much color the room has, from 0 to 1. */
  color: number
  /** How often the fight has turned. */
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
  /** The seconds that a step lasts. */
  pace: number
}>

export type Part = Readonly<{
  name: string
  /** How loud it is, from 0 to 1, by the mood of the moment. */
  heard: (mood: Mood) => number
  /** Plays what begins at this step, if anything does. */
  play: (stage: Stage, at: number, moment: Moment, loud: number) => void
}>

export type Piece = Readonly<{
  /** The seconds that a step lasts. */
  pace: number
  /**
   * How much slower each bar is than it is written, over and over: a phrase begins to
   * move, and lingers at its end.
   */
  sway: readonly number[]
  /** The bars at which a fight begins, by turns. */
  fights: readonly number[]
  /** So many bars of a won room only end the fight: who just walks in skips them. */
  landing: number
  /** The notes that go round and round in it. */
  round: Line
  chords: Chords
  parts: readonly Part[]
}>

/**
 * Notes for each bar, from the lowest up, such as "D3 A3 D4 F4". With "-" the chord of
 * the bar before goes on.
 */
export type Chords = readonly string[]

/**
 * Bars, in marks that all last equally long. "D5" begins a note, "-" holds it and "."
 * is silence.
 */
export type Line = readonly string[]

type Note = Readonly<{
  pitch: number
  steps: number
  /** The pitch of the note that it is bound to, if there was no breath between. */
  from?: number
}>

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
  /** Where the note that is being held began, if there is one. */
  let begun: number | null = null
  for (const { mark, steps } of marks) {
    if (mark === ".") begun = null
    else if (mark !== "-") {
      const from = begun === null ? undefined : notes.get(begun)?.pitch
      notes.set(place, { pitch: pitchOf(mark), steps: 0, from })
      begun = place
    }
    const note = begun === null ? null : notes.get(begun)
    if (begun !== null && note) {
      notes.set(begun, { ...note, steps: note.steps + steps })
    }
    place += steps
  }
  read.set(line, notes)
  return notes
}

/** The note of a line that begins at this step, and for how many it is held. */
export const noteAt = (
  line: Line,
  { bar, step }: Pick<Moment, "bar" | "step">,
): Note | null => notesOf(line).get((bar % line.length) * STEPS + step) ?? null

/** The notes of the chord in this bar, in hertz, and in how many bars it is over. */
export const chordAt = (
  chords: Chords,
  bar: number,
): Readonly<{ notes: readonly number[]; bars: number; isNew: boolean }> => {
  const at = (nth: number) => chords[(nth + chords.length) % chords.length]
  const place = bar % chords.length
  let first = place
  while (at(first) === "-") first -= 1
  let next = place + 1
  while (at(next) === "-") next += 1
  const notes = at(first).split(" ").map(pitchOf)
  return { notes, bars: next - place, isNew: first === place }
}

/** Heard in one phase only, and there as loudly as its mood says. */
export const inPhase =
  (phase: Phase, loud: (mood: Mood) => number = () => 1) =>
  (mood: Mood): number =>
    mood.phase === phase ? loud(mood) : 0

/** Silent up to one value, then louder and louder up to another. */
export const between =
  (from: number, to: number) =>
  (value: number): number =>
    Math.max(0, Math.min(1, (value - from) / (to - from)))
