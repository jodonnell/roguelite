import { noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

const splash = (synth: Synth, loud: number, after = 0) => {
  noise(synth, {
    from: vary(1300, 0.12),
    to: 500,
    q: 0.7,
    after,
    attack: 0.01,
    length: 0.2,
    loud,
  })
  const drop = { type: "sine", length: 0.06 } as const
  for (let i = 0; i < 3; i += 1) {
    const from = vary(700 + i * 170, 0.15)
    const at = after + 0.05 + i * 0.045
    tone(synth, { from, to: from * 1.5, after: at, loud: loud * 0.3, ...drop })
  }
}

/** Wet rope, and all that runs out of it. */
export const net: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.06)
    const rush = { after, attack: 0.07, length: 0.14, q: 0.7 }
    noise(synth, { from: vary(420, 0.1), to: 1100, loud: 0.6, ...rush })
  },
  hit(synth) {
    splash(synth, 0.5)
    tone(synth, { from: vary(190), to: 90, length: 0.1, loud: 0.5 })
  },
  taken: (synth) => splash(synth, 0.3),
  crafts: {
    caught: (synth) => splash(synth, 0.34, 0.03),
    // A long rope goes tight, and is let go.
    slung(synth, force) {
      const from = vary(150, 0.05)
      tone(synth, {
        type: "triangle",
        from,
        to: from * 2.6,
        attack: 0.02,
        length: 0.14,
        loud: 0.3 + force * 0.2,
      })
      splash(synth, 0.24 + force * 0.2, 0.08)
    },
  },
}
