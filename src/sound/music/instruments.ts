import { noise, type Synth, tone, vary } from "../synth"

/** A player is never quite on the beat. */
const LATE_SECONDS = 0.007

const byHand = (synth: Synth): Synth => ({
  ...synth,
  at: synth.at + Math.random() * LATE_SECONDS,
})

type Instrument = (
  synth: Synth,
  pitch: number,
  seconds: number,
  loud: number,
) => void

/** Small steel teeth, plucked by a drum with pins. */
export const musicBox: Instrument = (synth, pitch, seconds, loud) => {
  tone(synth, { from: pitch, length: seconds, loud })
  tone(synth, { from: pitch * 3, length: seconds * 0.4, loud: loud * 0.2 })
  tone(synth, { from: pitch * 5.4, length: 0.06, loud: loud * 0.16 })
}

export const lute: Instrument = (synth, pitch, seconds, loud) => {
  const at = byHand(synth)
  const from = vary(pitch, 0.0015)
  tone(at, { type: "triangle", from, length: seconds, loud })
  const string = { length: seconds * 0.45, loud: loud * 0.5 }
  tone(at, { type: "sawtooth", from, cutoff: pitch * 5, ...string })
  noise(at, { from: 2400, length: 0.014, loud: loud * 0.3 })
}

export const bass: Instrument = (synth, pitch, seconds, loud) => {
  const at = byHand(synth)
  tone(at, { from: pitch, attack: 0.01, length: seconds, loud })
  // Small speakers leave out the lowest tone: this one tells where it is.
  const wood = { attack: 0.008, length: seconds * 0.6, loud: loud * 0.4 }
  tone(at, { type: "triangle", from: pitch * 2, cutoff: 500, ...wood })
}

/** Air through brass tongues, from a small organ with bellows. */
export const reed: Instrument = (synth, pitch, seconds, loud) => {
  const breath = { attack: 0.18, hold: seconds * 0.7, length: seconds * 0.5 }
  for (const off of [0.997, 1.003]) {
    const from = pitch * off
    const shape = { ...breath, loud: loud * 0.5, cutoff: 900 }
    tone(synth, { type: "sawtooth", from, ...shape })
  }
}

export const flute: Instrument = (synth, pitch, seconds, loud) => {
  const at = byHand(synth)
  const breath = { attack: 0.045, hold: seconds * 0.55, length: seconds * 0.4 }
  const wobble = { rate: 5.2, depth: pitch * 0.006 }
  tone(at, { from: pitch, wobble, ...breath, loud })
  const edge = { ...breath, loud: loud * 0.28 }
  tone(at, { type: "triangle", from: pitch * 2, wobble, ...edge })
  noise(at, { from: pitch * 2, q: 3, length: 0.09, loud: loud * 0.22 })
}

/** A horn that has seen better days. */
export const horn: Instrument = (synth, pitch, seconds, loud) => {
  const breath = { attack: 0.07, hold: seconds * 0.6, length: seconds * 0.35 }
  for (const off of [0.995, 1.004]) {
    const from = pitch * off
    const shape = { ...breath, loud: loud * 0.5, cutoff: pitch * 3.2 }
    tone(synth, { type: "sawtooth", from, ...shape })
  }
}

/** A drum of skin on a hoop, struck in the middle. */
export const drum = (synth: Synth, loud: number, pitch = 72) => {
  const at = byHand(synth)
  tone(at, { from: pitch * 1.9, to: pitch, length: 0.26, loud })
  noise(at, { filter: "lowpass", from: 900, length: 0.05, loud: loud * 0.4 })
}

/** The same drum, tapped at its edge. */
export const tap = (synth: Synth, loud: number) => {
  const at = byHand(synth)
  noise(at, { from: vary(1500, 0.08), q: 2, length: 0.05, loud })
  tone(at, { from: 340, to: 260, length: 0.05, loud: loud * 0.6 })
}

/** A gourd with seeds in it. */
export const shaker = (synth: Synth, loud: number) => {
  const shape = { attack: 0.018, length: 0.045, loud }
  noise(byHand(synth), { filter: "highpass", from: 6200, ...shape })
}

/** Bowed, and a little rough. It slides into its notes from below. */
export const fiddle: Instrument = (synth, pitch, seconds, loud) => {
  const at = byHand(synth)
  const bow = { attack: 0.05, hold: seconds * 0.65, length: seconds * 0.35 }
  const wobble = { rate: 5.8, depth: pitch * 0.007 }
  const string = { type: "sawtooth", from: pitch, wobble } as const
  tone(at, { ...string, cutoff: pitch * 3.4, ...bow, loud: loud * 0.8 })
  tone(at, { type: "triangle", from: pitch, wobble, ...bow, loud: loud * 0.6 })
  const slide = { attack: 0.02, length: 0.06, loud: loud * 0.35 }
  tone(at, { type: "triangle", from: pitch * 0.94, to: pitch, ...slide })
}
