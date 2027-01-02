import { pitchOf } from "../scale"
import type { Written } from "./written"

/*
 * What a chord is made of, and who takes which of its tones. So a long piece can say "Gm"
 * for a bar, and each of its voices goes to the nearest tone that there is.
 */

const TONES = {
  Gm: ["G", "Bb", "D"],
  G: ["G", "B", "D"],
  Bb: ["Bb", "D", "F"],
  Cm: ["C", "Eb", "G"],
  Cm7: ["C", "Eb", "G", "Bb"],
  C: ["C", "E", "G"],
  Dm: ["D", "F", "A"],
  D: ["D", "F#", "A"],
  /** With neither F nor F#: it fits whatever comes. */
  D5: ["D", "A"],
  /** Nothing but the note that it stands on. */
  D1: ["D"],
  Eb: ["Eb", "G", "Bb"],
  F: ["F", "A", "C"],
  /** Under a D that is to come: nothing is as dark. */
  Adim: ["A", "C", "Eb"],
  A7: ["A", "C#", "E"],
} as const satisfies Record<string, readonly string[]>
type Chord = keyof typeof TONES

const isChord = (name: string): name is Chord => name in TONES
const chordOf = (name: string): readonly string[] => {
  if (!isChord(name)) throw new Error(`There is no chord ${name}`)
  return TONES[name]
}

/** All tones of a chord that a voice may take, and how high they are. */
const tonesOf = (chord: string) =>
  OCTAVES.flatMap((octave) =>
    chordOf(chord).map((name) => {
      const tone = `${name}${octave}`
      return { tone, pitch: pitchOf(tone) }
    }),
  )
const known = new Map<string, ReturnType<typeof tonesOf>>()

const OCTAVES = [2, 3, 4, 5]
const HALF_TONE = 2 ** (1 / 12)

/** The highest tone of a chord that is at least so many half tones below a note. */
export const below = (chord: string, note: string, least = 0): string => {
  const most = pitchOf(note) * HALF_TONE ** (0.5 - least)
  const tones = known.get(chord) ?? tonesOf(chord)
  known.set(chord, tones)
  return tones
    .filter(({ pitch }) => pitch < most)
    .reduce((best, one) => (one.pitch > best.pitch ? one : best)).tone
}

/** From a beat on, a chord for each bar. */
export type Chords = readonly (readonly [beat: number, chord: string])[]
export const perBar = (from: number, bar: number, names: string) =>
  names.split(" ").map((name, i) => [from + i * bar, name] as const)

/** One voice through these chords, close under `top`. */
export const voice = (chords: Chords, top: string, least = 0) =>
  chords.map(([beat, chord]) => [beat, below(chord, top, least)] as const)

/** The same as words for a pen, where a tone that stays is held on. */
export const held = (
  tones: readonly (readonly [beat: number, note: string])[],
  until: number,
): string => {
  const words: { note: string; beats: number }[] = []
  for (const [i, [beat, note]] of tones.entries()) {
    const beats = (tones[i + 1]?.[0] ?? until) - beat
    const last = words.at(-1)
    if (last?.note === note) last.beats += beats
    else words.push({ note, beats })
  }
  return words.map(({ note, beats }) => `${note}:${beats}`).join(" ")
}

/** Somebody below goes along with a melody, on the tones of the chords. */
export const along = (melody: readonly Written[], chords: Chords): Written[] =>
  melody.map(([beat, note, beats, loud, how]) => {
    const [, chord] = chords.findLast(([at]) => at <= beat + 1e-6) ?? chords[0]
    return [beat, below(chord, note, 3), beats, loud, how]
  })
