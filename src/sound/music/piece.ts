import { pitchOf } from "../scale"
import type { Synth } from "../synth"

/*
 * How music is written down here. All of it limps along in bars of seven beats,
 * two and two and three, as a family with odd legs would dance.
 */

export const BEATS = 7
export const BARS = 4

/**
 * Four bars. In a tune, "D5" begins a note, "-" holds it for another beat and "."
 * is silence.
 */
export type Phrase = Readonly<{
  tune: readonly [string, string, string, string]
  /** A second tune, if the piece has a part that plays it. */
  over?: readonly [string, string, string, string]
  /** Four notes for each bar, from the lowest up. */
  chords: readonly [Chord, Chord, Chord, Chord]
}>
type Chord = readonly [string, string, string, string]

/** One beat of a phrase that is being played. */
export type Moment = Readonly<{
  phrase: Phrase
  bar: number
  beat: number
  /** The seconds that a beat lasts. */
  pace: number
}>

export type Part = Readonly<{
  name: string
  /** How loud it is, from 0 to 1, by the feeling of the moment, also 0 to 1. */
  heard: (feeling: number) => number
  /** Plays what begins at this beat, if anything does. */
  play: (synth: Synth, moment: Moment) => void
}>

export type Piece = Readonly<{
  pace: number
  /** What a beat lasts as a part of that, if the feeling makes it hurry. */
  hurries?: (feeling: number) => number
  /**
   * For how many bars it wakes up, whatever is on the screen: until then it feels
   * only a part of what it would.
   */
  dawns?: number
  /** The first comes every other time, and any of the rest between. */
  phrases: readonly [Phrase, ...Phrase[]]
  parts: readonly Part[]
}>

/** Silent up to one feeling, then louder and louder up to another. */
export const between =
  (from: number, to: number) =>
  (feeling: number): number =>
    Math.max(0, Math.min(1, (feeling - from) / (to - from)))

/** The note that begins at this beat, and for how many beats it is held. */
export const noteAt = (
  tune: readonly string[],
  { bar, beat }: Pick<Moment, "bar" | "beat">,
): { pitch: number; beats: number } | null => {
  const marks = tune.flatMap((line) => line.split(" "))
  const place = bar * BEATS + beat
  const mark = marks[place]
  if (mark === "-" || mark === ".") return null
  let beats = 1
  while (marks[place + beats] === "-") beats += 1
  return { pitch: pitchOf(mark), beats }
}
