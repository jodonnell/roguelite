import { bar, noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** Down, and what is hidden in it: the less there is of the one, the more of the other. */
export const bolster: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.07)
    const cloth = { after, attack: 0.08, length: 0.16 }
    noise(synth, { from: vary(420, 0.1), to: 260, loud: 0.7, q: 0.7, ...cloth })
  },
  hit(synth) {
    const soft = { filter: "lowpass", from: vary(620, 0.1) } as const
    noise(synth, { ...soft, length: 0.12, loud: 0.7 })
    tone(synth, { from: vary(140), to: 70, length: 0.12, loud: 0.5 })
  },
  taken(synth) {
    const flop = { filter: "lowpass", from: 700, length: 0.12 } as const
    noise(synth, { ...flop, loud: 0.5 })
    noise(synth, { ...flop, after: 0.2, loud: 0.4 })
    // There was something hard in there.
    bar(synth, { pitch: 392, after: 0.23, length: 0.3, loud: 0.14 })
  },
  crafts: {
    puff(synth, force) {
      const air = { attack: 0.02, length: 0.14 + force * 0.1, q: 0.6 }
      noise(synth, { from: 1500, to: 3200, loud: 0.1 + force * 0.14, ...air })
    },
    bare(synth) {
      noise(synth, {
        from: 900,
        to: 3400,
        attack: 0.02,
        length: 0.4,
        loud: 0.3,
      })
      bar(synth, { pitch: 392, length: 0.7, loud: 0.34 })
      bar(synth, { pitch: 587, after: 0.05, length: 0.5, loud: 0.16 })
    },
    plump(synth) {
      const pat = { filter: "lowpass", from: 800, length: 0.05 } as const
      noise(synth, { ...pat, loud: 0.1 })
    },
  },
}
