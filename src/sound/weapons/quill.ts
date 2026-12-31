import { glow, tinkle } from "../glass"
import { pitchOf } from "../scale"
import { bar, later, noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** A nib on paper. What it has written is glass, and breaks. */
export const quill: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.02)
    // One stroke, and a dot.
    const scratch = { after, attack: 0.02, length: 0.08, q: 3 }
    noise(synth, { from: vary(3000, 0.1), to: 4400, loud: 0.6, ...scratch })
  },
  hit(synth) {
    bar(synth, { pitch: vary(880, 0.04), length: 0.1, loud: 0.26 })
    noise(synth, { from: vary(2400, 0.1), q: 2, length: 0.04, loud: 0.7 })
  },
  taken(synth) {
    for (let i = 0; i < 4; i += 1) {
      const from = vary(3000, 0.2)
      const stroke = { after: i * 0.07, attack: 0.015, length: 0.04, q: 3 }
      noise(synth, { from, to: from * 1.3, loud: 0.26, ...stroke })
    }
    bar(synth, { pitch: 1175, after: 0.34, length: 0.3, loud: 0.12 })
  },
  crafts: {
    true(synth, force) {
      const from = 1400 + force * 800
      noise(synth, { from, to: 5200, attack: 0.01, length: 0.16, loud: 0.34 })
      tone(synth, {
        from: 196,
        to: 65,
        length: 0.2 + force * 0.2,
        loud: 0.3 + force * 0.3,
      })
      glow(synth, pitchOf("D5"), 0.18, 0.4)
      tinkle(later(synth, 0.05), 3 + Math.round(force * 7), 0.07)
    },
    smudge(synth) {
      const wet = { attack: 0.02, length: 0.16, loud: 0.24 }
      noise(synth, { filter: "lowpass", from: 900, to: 300, ...wet })
    },
  },
}
