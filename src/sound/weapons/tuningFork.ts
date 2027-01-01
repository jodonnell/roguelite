import { bar, noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

const NOTE = 440
/** The five of them, each on a note of its own. */
const CHORD = [1, 1.25, 1.5, 1.875, 2.25]

const ping = (synth: Synth, loud: number, length = 0.9) => {
  tone(synth, { from: NOTE * 2, length, loud })
  tone(synth, {
    from: NOTE * 2 * 1.004,
    length: length * 0.8,
    loud: loud * 0.6,
  })
}

/** One clear note, and the five bees that make a chord of it. */
export const tuningFork: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.05)
    noise(synth, {
      from: vary(900, 0.1),
      to: 1900,
      after,
      attack: 0.04,
      length: 0.08,
      loud: 0.4,
    })
  },
  hit(synth) {
    bar(synth, { pitch: vary(NOTE, 0.01), length: 0.3, loud: 0.4 })
  },
  taken: (synth) => ping(synth, 0.34, 1.4),
  crafts: {
    chord(synth, force) {
      const count = Math.max(1, Math.round(CHORD.length * force))
      CHORD.slice(0, count).forEach((high, i) => {
        const from = (NOTE / 2) * high
        const note = { from, attack: 0.004 + i * 0.012, length: 0.42 } as const
        tone(synth, { type: "sawtooth", cutoff: 1900, loud: 0.17, ...note })
        bar(synth, {
          pitch: from * 2,
          after: i * 0.012,
          length: 0.4,
          loud: 0.15,
        })
      })
      noise(synth, { from: 2400, q: 1, length: 0.06, loud: 0.3 + force * 0.2 })
    },
    hums: (synth) => ping(synth, 0.16, 0.5),
  },
}
