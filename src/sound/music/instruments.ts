import { pitchOf } from "../scale"
import { noise, type Synth, tone } from "../synth"

/*
 * Small ones of those who play the music, for the great moments of a run. They are made
 * on the spot, in step with what is seen.
 */

type Instrument = (
  synth: Synth,
  pitch: number,
  seconds: number,
  loud: number,
) => void

/** A hammer of felt, and as much pedal as there is. */
export const felt: Instrument = (synth, pitch, seconds, loud) => {
  for (const [n, part, long] of [
    [1, 1, 1],
    [2, 0.42, 0.7],
    [3, 0.16, 0.5],
    [4, 0.07, 0.35],
  ]) {
    const shape = { attack: 0.007, length: seconds * long, loud: loud * part }
    tone(synth, { from: pitch * n, ...shape })
  }
  noise(synth, { filter: "lowpass", from: 260, length: 0.05, loud: loud * 0.3 })
}

export const lowNote: Instrument = (synth, pitch, seconds, loud) => {
  tone(synth, { from: pitch, attack: 0.04, length: seconds, loud })
  // Small speakers leave out the lowest tone: this one tells where it is.
  const above = { attack: 0.04, length: seconds * 0.7, loud: loud * 0.3 }
  tone(synth, { from: pitch * 2, ...above })
}

/** Three with bows, who aren't quite in tune with each other. */
export const bow: Instrument = (synth, pitch, seconds, loud) => {
  for (const off of [0.9955, 1.0012, 1.0048]) {
    const breath = { attack: seconds * 0.3, hold: seconds * 0.3 }
    tone(synth, {
      type: "sawtooth",
      from: pitch * off,
      cutoff: pitch + 900,
      ...breath,
      length: seconds * 0.8,
      loud: loud * 0.45,
      wobble: { rate: 5 + off, depth: pitch * 0.004 },
    })
  }
}

/** A drum under a cloth, far away. */
export const softDrum = (synth: Synth, loud: number) => {
  const pitch = pitchOf("A1")
  tone(synth, { from: pitch * 1.4, to: pitch, length: 0.8, loud })
}
