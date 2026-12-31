import { later, noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

const creak = (synth: Synth, from: number, after = 0, loud = 0.2) =>
  tone(synth, {
    type: "sawtooth",
    from,
    to: from * 1.35,
    cutoff: 900,
    after,
    attack: 0.02,
    length: 0.08,
    loud,
  })
const clasp = (synth: Synth, after = 0, loud = 0.5) => {
  noise(synth, { from: vary(3200), q: 5, after, length: 0.02, loud })
  tone(synth, { from: vary(1900), after, length: 0.05, loud: loud * 0.2 })
}

/** Old leather, two brass clasps, and a great deal of linen. */
export const suitcase: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    creak(synth, vary(170), 0, 0.25)
    const rush = { attack: 0.03, length: 0.09, loud: 0.4 }
    noise(synth, { from: 340, to: 620, after: windupSeconds, ...rush })
  },
  hit(synth) {
    tone(synth, { from: vary(150), to: 62, length: 0.12, loud: 0.6 })
    noise(synth, { from: 700, q: 0.8, length: 0.05, loud: 0.5 })
    clasp(synth, 0.03, 0.25)
  },
  taken(synth) {
    creak(synth, 150, 0, 0.24)
    clasp(synth, 0.1)
    clasp(synth, 0.2)
  },
  crafts: {
    // It whistles on its way down, and all beneath it are warned.
    falls(synth) {
      const long = { attack: 0.04, length: 0.42, loud: 0.13 }
      tone(synth, { type: "triangle", from: 1500, to: 520, ...long })
      noise(synth, { from: 500, to: 1100, attack: 0.1, length: 0.3, loud: 0.1 })
    },
    lands(synth, force) {
      const low = 120 - force * 50
      const long = 0.12 + force * 0.22
      tone(synth, { from: low, to: 38, length: long, loud: 0.5 + force * 0.4 })
      noise(synth, { from: 420, q: 0.6, length: long * 0.6, loud: 0.5 })
      clasp(synth, 0.01, 0.4)
      clasp(synth, 0.04, 0.4)
      // And out it all flies.
      const flap = later(synth, 0.05)
      for (let i = 0; i < 3 + Math.round(force * 3); i += 1) {
        const each = { after: i * 0.035, attack: 0.012, length: 0.04 }
        noise(flap, { from: vary(1100, 0.3), loud: 0.26, ...each })
      }
    },
  },
}
