import { noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** Through its nose, half asleep. */
const hum = (synth: Synth, from: number, to: number, after = 0, loud = 0.22) =>
  tone(synth, {
    type: "triangle",
    from,
    to,
    cutoff: 900,
    after,
    attack: 0.04,
    length: 0.16,
    loud,
  })
const claws = (synth: Synth, after = 0, loud = 0.5) => {
  for (let i = 0; i < 3; i += 1) {
    const each = { after: after + i * 0.018, length: 0.018, loud }
    noise(synth, { from: vary(2300, 0.1), q: 5, ...each })
  }
}

/** Wool, three claws, and somebody who would rather sleep. */
export const sloth: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const wool = { after: windupSeconds, attack: 0.02, length: 0.09 }
    noise(synth, { from: vary(420), to: 900, loud: 0.42, ...wool })
  },
  hit(synth) {
    tone(synth, { from: vary(190), to: 90, length: 0.09, loud: 0.5 })
    claws(synth, 0.01, 0.35)
  },
  taken(synth) {
    // A yawn.
    hum(synth, 240, 400, 0, 0.18)
    hum(synth, 400, 190, 0.18, 0.2)
  },
  crafts: {
    grabs(synth) {
      claws(synth, 0, 0.7)
      tone(synth, { from: 220, to: 330, after: 0.03, length: 0.12, loud: 0.3 })
    },
    misses(synth) {
      hum(synth, 300, 170, 0, 0.18)
    },
    kicks(synth, force) {
      const low = { length: 0.12, loud: 0.5 + force * 0.3 }
      tone(synth, { from: 170 - force * 40, to: 55, ...low })
      noise(synth, { from: 900, q: 0.8, length: 0.05, loud: 0.5 })
    },
    flies(synth, force) {
      const rush = { attack: 0.05, length: 0.22, loud: 0.2 + force * 0.2 }
      noise(synth, { from: 400, to: 1300 + force * 500, ...rush })
      hum(synth, 300, 300 + force * 260, 0, 0.2)
    },
    drops(synth) {
      hum(synth, 280, 210, 0, 0.14)
    },
  },
}
