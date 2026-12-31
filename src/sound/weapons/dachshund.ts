import { noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

const yap = (synth: Synth, from: number, after = 0, loud = 0.3) => {
  const voice = { type: "sawtooth", cutoff: 1500, attack: 0.012 } as const
  tone(synth, { ...voice, from, to: from * 0.62, after, length: 0.07, loud })
}
const gulp = (synth: Synth, from: number, after = 0) =>
  tone(synth, { from, to: from * 1.9, after, length: 0.08, loud: 0.3 })

/** A squeaky toy with a good appetite. */
export const dachshund: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    yap(synth, vary(460, 0.1), Math.max(0, windupSeconds - 0.03), 0.5)
    const cloth = { after: windupSeconds, attack: 0.02, length: 0.07 }
    noise(synth, { from: 900, to: 1500, loud: 0.4, ...cloth })
  },
  hit(synth) {
    // Its jaws, twice.
    for (const after of [0, 0.045]) {
      noise(synth, {
        from: vary(1300, 0.1),
        q: 2,
        after,
        length: 0.025,
        loud: 1,
      })
    }
    tone(synth, { from: vary(260), to: 150, length: 0.08, loud: 0.4 })
  },
  taken(synth) {
    yap(synth, 520, 0, 0.2)
    yap(synth, 620, 0.13, 0.2)
  },
  crafts: {
    grows(synth, force) {
      gulp(synth, 220 - force * 70)
      const stretch = { after: 0.08, attack: 0.04, length: 0.16, loud: 0.14 }
      tone(synth, { type: "triangle", from: 300, to: 620, ...stretch })
    },
    full(synth) {
      gulp(synth, 130)
      const burp = { type: "sawtooth", cutoff: 420, attack: 0.03 } as const
      const wobble = { rate: 24, depth: 14 }
      const long = { after: 0.16, length: 0.3, loud: 0.4 }
      tone(synth, { ...burp, from: 105, to: 82, wobble, ...long })
    },
    gulp: (synth) => gulp(synth, vary(260, 0.1)),
    fright(synth) {
      const whine = { attack: 0.02, length: 0.24, loud: 0.2 }
      tone(synth, { type: "triangle", from: 900, to: 420, ...whine })
    },
    hungry(synth) {
      const growl = { type: "triangle", attack: 0.05, length: 0.22 } as const
      tone(synth, { ...growl, from: 150, to: 96, loud: 0.14 })
    },
  },
}
