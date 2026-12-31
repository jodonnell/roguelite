import { glow, tinkle } from "../glass"
import { castle } from "../music/castle"
import { BARS, BEATS, noteAt } from "../music/piece"
import { pitchOf } from "../scale"
import { later, noise, type Synth, tone } from "../synth"

type Step = Readonly<{ pitch: number; chord: readonly number[] }>

/** The castle's tune, note by note, each with the chord that belongs to it. */
const TUNE: readonly Step[] = castle.phrases.flatMap(({ tune, chords }) =>
  Array.from({ length: BARS * BEATS }).flatMap((_, place) => {
    const bar = Math.floor(place / BEATS)
    const note = noteAt(tune, { bar, beat: place % BEATS })
    return note ? [{ pitch: note.pitch, chord: chords[bar].map(pitchOf) }] : []
  }),
)

const glass = (synth: Synth, pitch: number, loud: number, length: number) => {
  tone(synth, { from: pitch, length, loud })
  tone(synth, { from: pitch * 2.01, length: length * 0.5, loud: loud * 0.24 })
}

/**
 * A feather lights up. The light runs up a chord, and opens into one note of the
 * castle's tune. The next purchase has the next note: whoever wants to know how it
 * goes on has to buy another.
 */
export const purchase = (synth: Synth, bought: number, isFull: boolean) => {
  const { pitch, chord } = TUNE[Math.max(0, bought - 1) % TUNE.length]
  // The seal.
  tone(synth, { from: 190, to: 74, length: 0.13, loud: 0.42 })
  noise(synth, { filter: "lowpass", from: 900, length: 0.05, loud: 0.2 })
  // The light comes from the hen, faster and faster.
  let after = 0.07
  ;[chord[1], chord[2], chord[3], chord[1] * 2, chord[2] * 2].forEach(
    (from, i) => {
      glass(later(synth, after), from * 2, 0.07 + i * 0.012, 0.3)
      after += 0.062 - i * 0.008
    },
  )
  const open = later(synth, after)
  glass(open, pitch, 0.27, 1.3)
  glow(open, pitch * 2, 0.1, 0.7)
  for (const from of chord) {
    const warm = { attack: 0.05, hold: 0.15, length: 1, loud: 0.055 }
    tone(open, { type: "triangle", from, ...warm })
  }
  tinkle(later(open, 0.12), 5, 0.035)
  if (!isFull) return
  // All of it is alight: a star, and the chord once more from the top.
  ;[...chord].reverse().forEach((from, i) => {
    glass(later(open, 0.3 + i * 0.075), from * 4, 0.07, 0.6)
  })
  glass(later(open, 0.66), chord[0] * 4, 0.17, 1.5)
}
