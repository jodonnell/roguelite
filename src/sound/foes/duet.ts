import { pitchOf } from "../scale"
import { later, noise, type Synth, tone } from "../synth"

/*
 * What Huffkin and Dame Treble sound like together: he has the wind, and she the
 * voice.
 */

export type Breath = Readonly<{
  after?: number
  attack?: number
  hold?: number
  length: number
  loud: number
}>
type Pipe = Breath &
  Readonly<{
    from: number
    to?: number
    wobble?: Readonly<{ rate: number; depth: number }>
  }>

/** A stopped pipe of tin: hollow, and one hears the wind at its mouth. */
export const pipe = (synth: Synth, { loud, ...note }: Pipe) => {
  const { from, to = from } = note
  tone(synth, { ...note, loud: loud * 0.8 })
  const third = { from: from * 3, to: to * 3, wobble: undefined }
  tone(synth, { ...note, ...third, loud: loud * 0.16 })
  tone(synth, { ...note, type: "triangle", loud: loud * 0.3 })
  const { after = 0, attack = 0.01 } = note
  const chiff = { after, attack: attack / 2, length: 0.05, loud: loud * 0.4 }
  noise(synth, { from: from * 4, q: 3, ...chiff })
}

/** Their chord. It is a good one, if it is in tune. */
const CHORD = ["D3", "A3", "D4", "F4", "A4"].map(pitchOf)

/** How far each of its notes is off, for each time that he pumps. */
const OFF = [
  [0, 0.006, -0.004, 0.01, 0],
  [0, -0.02, 0.022, -0.028, 0.03],
  [0.012, -0.05, 0.055, 0.045, -0.06],
]

/** He pumps, and she sounds. Each time they agree less. */
export const pumpChord = (synth: Synth, nth: number) => {
  const off = OFF[Math.min(nth, OFF.length - 1)]
  const blow = { attack: 0.03, hold: 0.16, length: 0.3 }
  CHORD.forEach((pitch, i) =>
    pipe(synth, { from: pitch * (1 + off[i]), loud: 0.105, ...blow }),
  )
  noise(synth, { from: 900, to: 300, attack: 0.02, length: 0.3, loud: 0.161 })
  tone(synth, { from: 105, to: 60, length: 0.2, loud: 0.186 })
}

/** They bump into each other, and that was not his fault. */
export const bump = (synth: Synth) => {
  const huff = { attack: 0.01, length: 0.12, loud: 0.26 }
  noise(synth, { from: 700, to: 350, q: 1, ...huff })
  pipe(synth, { from: 622, to: 554, after: 0.03, length: 0.12, loud: 0.17 })
}

/** Both are gone, and only now it is in tune. */
export const inTuneAtLast = (synth: Synth) => {
  CHORD.forEach((from, i) => {
    const swells = { after: 0.4 + i * 0.06, attack: 0.35, hold: 0.9 }
    pipe(synth, { from, loud: 0.13, length: 1.5, ...swells })
  })
}

/** They have hung there for long. He fills himself, she tries her note. */
export const bothWake = (synth: Synth) => {
  const fills = { attack: 0.6, length: 0.2, loud: 0.192 }
  noise(synth, { from: 260, to: 800, q: 1.3, ...fills })
  const at = later(synth, 0.8)
  const blow = { attack: 0.05, hold: 0.3, length: 0.5 }
  pipe(at, { from: pitchOf("A4"), loud: 0.208, ...blow })
  pipe(at, { from: pitchOf("D3"), loud: 0.24, ...blow, after: 0.55 })
  // They go on at the same time, and neither gives way.
  pipe(at, { from: pitchOf("Bb4"), loud: 0.192, ...blow, after: 0.95 })
  pipe(at, { from: pitchOf("C3"), loud: 0.24, ...blow, after: 0.98 })
}
