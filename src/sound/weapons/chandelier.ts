import { tinkle } from "../glass"
import { bar, noise, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** Brass, a chain, and all its crystals. */
export const chandelier: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    // The chain is pulled tight, link by link.
    for (let i = 0; i < 4; i += 1) {
      const link = { after: windupSeconds * 0.4 + i * 0.022, length: 0.02 }
      noise(synth, { from: vary(2700, 0.15), q: 4, loud: 0.5, ...link })
    }
  },
  hit(synth) {
    bar(synth, { pitch: vary(262, 0.04), length: 0.3, loud: 0.5 })
    tinkle(synth, 3, 0.06)
  },
  taken(synth) {
    bar(synth, { pitch: 262, length: 0.5, loud: 0.24 })
    tinkle(synth, 7, 0.06)
  },
  crafts: {
    push(synth, force) {
      const by = 230 + force * 260
      const rush = { attack: 0.05, length: 0.16, q: 1 }
      noise(synth, {
        from: by,
        to: by * 1.7,
        loud: 0.16 + force * 0.14,
        ...rush,
      })
    },
    well(synth, force) {
      const by = 330 + force * 330
      noise(synth, {
        from: by,
        to: by * 2,
        attack: 0.05,
        length: 0.2,
        loud: 0.3,
      })
      bar(synth, { pitch: 587 + force * 293, length: 0.3, loud: 0.15 })
    },
    wall(synth, force) {
      bar(synth, {
        pitch: vary(330, 0.05),
        length: 0.16,
        loud: 0.1 + force * 0.2,
      })
      tone(synth, { from: 150, to: 80, length: 0.08, loud: 0.3 * force })
      tinkle(synth, 3, 0.05 * force)
    },
  },
}
