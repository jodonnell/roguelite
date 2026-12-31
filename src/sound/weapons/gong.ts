import { noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** Not in tune with each other, as in a bell, but crowded, and the high ones come late. */
const TONES = [
  [1, 1, 1, 0],
  [1.48, 0.55, 0.8, 0.01],
  [2.09, 0.5, 0.65, 0.03],
  [2.71, 0.34, 0.5, 0.06],
  [3.63, 0.22, 0.38, 0.09],
] as const

const strike = (synth: Synth, pitch: number, length: number, loud: number) => {
  for (const [high, part, long, late] of TONES) {
    const from = pitch * high
    const shape = { attack: 0.006 + late, length: length * long }
    // It sinks a little, as if it thought better of it.
    tone(synth, { from: from * 1.03, to: from, ...shape, loud: loud * part })
  }
  noise(synth, {
    from: pitch * 9,
    q: 0.6,
    attack: 0.04,
    length,
    loud: loud / 7,
  })
}

/** A dinner gong. The angrier it is, the higher and the longer it hums. */
export const gong: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.06)
    const rush = { after, attack: 0.06, length: 0.12 }
    noise(synth, { from: vary(420, 0.1), to: 760, loud: 0.6, ...rush })
  },
  hit(synth) {
    strike(synth, vary(156, 0.03), 0.24, 0.42)
    tone(synth, { from: 140, to: 62, length: 0.08, loud: 0.4 })
  },
  taken: (synth) => strike(synth, 156, 1.3, 0.24),
  crafts: {
    rings(synth, force) {
      strike(synth, 196 * (1 + force * 0.5), 0.4 + force * 0.5, 0.42)
      noise(synth, { from: 3400, q: 1.4, length: 0.05, loud: 0.35 })
    },
    minds: (synth, force) =>
      strike(synth, 196 * (1 + force * 0.5), 0.3 + force * 0.3, 0.2),
    booms(synth, force) {
      strike(synth, 104, 0.8 + force * 0.9, 0.5 + force * 0.2)
      tone(synth, { from: 120, to: 40, length: 0.3, loud: 0.4 + force * 0.3 })
      const wash = { attack: 0.05, length: 0.4 + force * 0.4 }
      noise(synth, { from: 900, to: 300, q: 0.5, ...wash, loud: 0.2 })
    },
  },
}
