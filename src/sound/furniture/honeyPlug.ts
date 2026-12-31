import { noise, type Synth, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

/** Something thick has to go through something narrow. */
const gulp = (synth: Synth, after: number, from: number, loud: number) => {
  const slow = { after, attack: 0.07, length: 0.2 }
  tone(synth, { from, to: from * 2.1, loud, ...slow })
  noise(synth, {
    from: from * 3,
    to: from * 5,
    q: 4,
    loud: loud * 0.5,
    ...slow,
  })
}

export const honeyPlug: FurnitureVoice = {
  told: {
    /** Wax snaps, and it isn't quite through yet. */
    cracks(synth) {
      for (const after of [0, 0.045]) {
        const snap = { after, attack: 0.001, length: 0.03, loud: 0.34 }
        noise(synth, { from: vary(1500, 0.15), q: 1.2, ...snap })
        tone(synth, { type: "triangle", from: 420, to: 260, ...snap })
      }
    },
    runs(synth) {
      tone(synth, { from: 480, to: 150, length: 0.09, loud: 0.4 })
      gulp(synth, 0.1, 92, 0.42)
      gulp(synth, 0.42, 78, 0.36)
    },
  },
  goes: (synth, { bit }) =>
    gulp(
      synth,
      0,
      vary(bit % 2 ? 98 : 84, 0.08),
      Math.max(0.06, 0.2 - bit * 0.02),
    ),
}
