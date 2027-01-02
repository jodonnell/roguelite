import type { Chords } from "../harmony"
import type { Written } from "../written"

/** Each part of a fight has so many bars, and three times eight of them differ. */
export const PART = 24

/** Legs of a fight, counted in bars of so many beats. */
export const legsIn = (bar: number) => {
  const leg = (first: number, bars: number, loud: number) => ({
    from: first * bar,
    to: (first + bars) * bar,
    loud,
  })
  return {
    leg,
    /** A part of the fight. Later it goes around in its second and third eight bars. */
    part: (nth: number, loud: number) => ({
      legs: [0, 8, 16].map((after) => leg(nth * PART + after, 8, loud)),
      again: 1,
    }),
  }
}

/** One note for each bar, as "G2 Eb2". */
export const perBarOf = (bar: number, notes: string): Chords =>
  notes.split(" ").map((note, i) => [i * bar, note] as const)

/** The same words or note, so many octaves up. */
export const higher = (text: string, octaves: number): string =>
  text.replace(
    /([A-G][#b]?)(\d)/g,
    (_, name: string, octave: string) => `${name}${Number(octave) + octaves}`,
  )

/** What a chord stands on, however it is turned. */
export const rootsOf = (chords: Chords): Chords =>
  chords.map(([beat, chord]) => [
    beat,
    `${chord === "Adim" ? "C" : chord.replace("m", "")}2`,
  ])

/** No speaker has anything of what is below this. */
const TOO_DEEP = "C1"

/** An octave below the bass, a tone that is more felt than heard: in these bars, so loud. */
export const deepBelow = (
  bass: Chords,
  bar: number,
  spans: readonly (readonly [
    first: number,
    last: number,
    from: number,
    to: number,
  ])[],
): Written[] =>
  spans.flatMap(([first, last, from, to]) =>
    bass.slice(first, last).map(([beat, note], i): Written => {
      const below = higher(note, -1)
      const loud = from + ((to - from) * i) / Math.max(1, last - first - 1)
      const pitch = below === TOO_DEEP ? note : below
      return [beat, pitch, bar, [loud * 0.7, loud, loud * 0.8]]
    }),
  )
