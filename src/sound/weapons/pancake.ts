import { bar, noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

const slap = (synth: Synth, loud: number) => {
  noise(synth, { filter: "lowpass", from: vary(1500, 0.1), length: 0.05, loud })
  tone(synth, { from: vary(300), to: 130, length: 0.07, loud: loud * 0.7 })
}
const sizzle = (synth: Synth, length: number, loud: number, after = 0) =>
  noise(synth, { from: 4200, q: 0.6, attack: 0.03, after, length, loud })

/** An iron pan, and what comes out of it. */
export const pancake: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.04)
    const rush = { after, attack: 0.05, length: 0.1 }
    noise(synth, { from: vary(700, 0.1), to: 1200, loud: 0.5, ...rush })
  },
  hit(synth) {
    bar(synth, { pitch: vary(494, 0.04), length: 0.22, loud: 0.42 })
    slap(synth, 0.4)
  },
  taken(synth) {
    bar(synth, { pitch: 494, length: 0.4, loud: 0.2 })
    sizzle(synth, 0.4, 0.1, 0.12)
  },
  crafts: {
    toss(synth) {
      const flip = { attack: 0.02, length: 0.12, loud: 0.16 }
      tone(synth, { type: "triangle", from: 260, to: 620, ...flip })
    },
    // Each catch is a note higher.
    caught(synth, force) {
      slap(synth, 0.3)
      bar(synth, { pitch: 392 * (1 + force * 0.8), length: 0.26, loud: 0.17 })
      sizzle(synth, 0.14 + force * 0.3, 0.05 + force * 0.09)
    },
    volley(synth, force) {
      bar(synth, { pitch: 494 * (1 + force * 0.8), length: 0.4, loud: 0.34 })
      slap(synth, 0.45)
      sizzle(synth, 0.3, 0.1)
    },
    smack: (synth, force) => slap(synth, 0.45 + force * 0.2),
    blaze(synth) {
      slap(synth, 0.7)
      tone(synth, { from: 150, to: 48, length: 0.32, loud: 0.6 })
      sizzle(synth, 0.6, 0.24)
    },
    flop(synth) {
      const wet = { filter: "lowpass", from: 700, length: 0.09 } as const
      noise(synth, { ...wet, loud: 0.4 })
      const sorry = { type: "triangle", after: 0.08, length: 0.16 } as const
      tone(synth, { ...sorry, from: 330, to: 208, loud: 0.12 })
    },
    picked: (synth) => slap(synth, 0.2),
    next: (synth) => sizzle(synth, 0.3, 0.08),
  },
}
