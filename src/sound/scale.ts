/**
 * All that rings in the game is in tune with its music: in D minor, or in
 * the keys next to it. The five notes of `RISING` are in all of those.
 */
const SEMITONES: Readonly<Record<string, number>> = {
  C: 0,
  "C#": 1,
  D: 2,
  Eb: 3,
  E: 4,
  F: 5,
  "F#": 6,
  G: 7,
  Ab: 8,
  A: 9,
  Bb: 10,
  B: 11,
}

/** The hertz of a note such as "A4", or "Eb2". */
export const pitchOf = (note: string): number => {
  const [, name, octave] = /^([A-G][#b]?)(\d)$/.exec(note) ?? []
  const semitone = SEMITONES[name]
  if (semitone === undefined) throw new Error(`There is no note ${note}`)
  return 440 * 2 ** ((semitone - 9) / 12 + Number(octave) - 4)
}

/** Five notes of the mode that sound well in any order, going up. */
const RISING = ["D5", "F5", "G5", "A5", "C6"].map(pitchOf)

/** The note this many steps up from the first. */
export const rising = (steps: number): number => {
  const octaves = Math.floor(steps / RISING.length)
  return RISING[steps % RISING.length] * 2 ** octaves
}
