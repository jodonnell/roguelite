import { pitchOf } from "../scale"
import {
  between,
  chordAt,
  inPhase,
  type Chords,
  type Line,
  type Moment,
  noteAt,
  type Part,
  STEPS,
} from "./piece"
import type { SeatName, Stage } from "./stage"

/*
 * What a player can be asked to do: carry a tune, hold a chord, break one up, or keep
 * the beat of a heart.
 */

type Task = Readonly<{
  name: string
  on: SeatName
  heard: Part["heard"]
  loud: number
  /** How much higher or lower it is played than it is written. */
  part?: number
  /** In which bars it is played, if not in all. */
  plays?: (bar: number) => boolean
  /** How loud each bar is, over and over: a phrase swells, and sinks. */
  breath?: readonly number[]
  /**
   * It comes in after so many bars of the phase, and is all there after so many: one
   * voice joins after the other, and the whole of it grows for as long as it goes on.
   */
  joins?: readonly [number, number]
  /** How much longer than written it is held. */
  rings?: number
}>

const isStruck = (name: SeatName): name is "piano" | "drum" =>
  name === "piano" || name === "drum"

/** Nobody is quite on the beat, nor quite as loud as the last time. */
const LATE_SECONDS = 0.016
const UNEVEN = 0.08
const late = () => Math.random() * LATE_SECONDS
const uneven = (value: number) => value * (1 + (Math.random() * 2 - 1) * UNEVEN)

type Played = Readonly<{
  pitch: number
  seconds: number
  loud: number
  from?: number
}>

const playOn = (stage: Stage, on: SeatName, at: number, note: Played) => {
  const loud = uneven(note.loud)
  if (isStruck(on)) stage.strike(at + late(), on, { ...note, loud })
  else stage.sing(on, { ...note, at, loud })
}

/** A fight as hard as can be is so many bars ahead of an easy one. */
const BARS_OF_FORCE = 4

const shareOf = (
  { loud, plays, breath, joins }: Omit<Task, "on">,
  { bar, past, mood }: Moment,
) => {
  // In a hard fight it is as if it had gone on for longer.
  const grown = past / STEPS + mood.force * BARS_OF_FORCE
  if (plays && !plays(bar)) return 0
  const here = joins ? between(joins[0], joins[1])(grown) : 1
  return loud * here * (breath ? breath[bar % breath.length] : 1)
}

/** One line, sung by one player. */
export const tune = (task: Task & Readonly<{ line: Line }>): Part => {
  const { name, on, heard, line, part = 1, rings = 1 } = task
  return {
    name,
    heard,
    play(stage, at, moment, share) {
      const loud = shareOf(task, moment) * share
      const note = noteAt(line, moment)
      if (!note || loud <= 0) return
      const { pitch, steps, from } = note
      playOn(stage, on, at, {
        pitch: pitch * part,
        seconds: steps * moment.pace * rings,
        loud,
        from: from && from * part,
      })
    },
  }
}

type OfChords = Task &
  Readonly<{
    chords: Chords
    /** Which notes of the chord, counted from the lowest. */
    which: readonly number[]
  }>

/** A chord is held until the next. A hand rolls it from the lowest up. */
export const hold = (task: OfChords): Part => {
  const { name, on, heard, chords, which, part = 1, rings = 1 } = task
  return {
    name,
    heard,
    play(stage, at, moment, share) {
      const loud = shareOf(task, moment) * share
      const { bar, step, past, pace } = moment
      if (loud <= 0 || step > 0) return
      const { notes, bars, isNew } = chordAt(chords, bar)
      // Whoever begins in the middle of a chord joins in at once.
      if (!isNew && past > 0) return
      const seconds = bars * STEPS * pace * rings
      which.forEach((nth, i) => {
        const pitch = notes[nth]
        if (!pitch) return
        const after = isStruck(on) ? i * 0.022 : 0
        playOn(stage, on, at + after, { pitch: pitch * part, seconds, loud })
      })
    },
  }
}

/** Some notes of the chord, over and over, as softly as breathing: "x..." */
export const pulse = (
  task: OfChords & Readonly<{ marks: readonly string[] }>,
): Part => {
  const { name, on, heard, chords, which, marks, part = 1, rings = 1 } = task
  return {
    name,
    heard,
    play(stage, at, moment, share) {
      const { bar, step, pace } = moment
      const hard = HARD[marks[bar % marks.length][step]] ?? 0
      const loud = hard * shareOf(task, moment) * share
      if (loud <= 0) return
      const { notes } = chordAt(chords, bar)
      for (const nth of which) {
        const pitch = notes[nth] * part
        playOn(stage, on, at, { pitch, seconds: rings * pace, loud })
      }
    },
  }
}

const HARD: Readonly<Record<string, number>> = { X: 1, x: 0.7, o: 0.45 }
const HEART = pitchOf("D2")

/** A drum: "X" is a beat, "x" a softer one and "o" hardly any. */
export const beats = (
  task: Omit<Task, "on"> & Readonly<{ marks: readonly string[] }>,
): Part => {
  const { name, heard, marks, part = 1 } = task
  return {
    name,
    heard,
    play(stage, at, moment, share) {
      const hard = HARD[marks[moment.bar % marks.length][moment.step]] ?? 0
      const loud = hard * shareOf(task, moment) * share
      if (loud > 0)
        playOn(stage, "drum", at, { pitch: HEART * part, seconds: 2, loud })
    },
  }
}

/**
 * The hero has fallen. The piano says the three notes once more, slower and slower, and
 * doesn't come to the third again: where that would be, there is nothing.
 */
export const farewell = (part = 1): Part =>
  tune({
    name: "farewell",
    on: "piano",
    line: [". A4 - E5 - D5 - - A4 - - E5 - . . ."],
    part,
    loud: 0.6,
    rings: 6,
    heard: inPhase("apart"),
  })
