import { bar, noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

const knock = (synth: Synth, pitch: number, loud: number, after = 0) => {
  bar(synth, { pitch: vary(pitch, 0.05), after, length: 0.1, loud })
  tone(synth, { from: pitch / 2, to: pitch / 4, after, length: 0.09, loud })
}

/** Old wood, and the floor under it. */
export const rollingPin: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.05)
    const rush = { after, attack: 0.06, length: 0.13, q: 0.8 }
    noise(synth, { from: vary(260, 0.1), to: 560, loud: 0.8, ...rush })
  },
  hit(synth) {
    knock(synth, 300, 0.6)
    noise(synth, { from: 900, length: 0.05, loud: 0.4 })
  },
  taken: (synth) => [0, 0.11, 0.2].forEach((at) => knock(synth, 290, 0.25, at)),
  crafts: {
    // It goes round and round: a knock for each time, and farther and farther off.
    rolls(synth, force) {
      const rounds = 3 + Math.round(force * 5)
      for (let i = 0; i < rounds; i += 1) {
        knock(
          synth,
          190 + (i % 2) * 24,
          (0.36 * (rounds - i)) / rounds,
          i * 0.1,
        )
      }
      const rumble = { filter: "lowpass", from: 220, attack: 0.05 } as const
      noise(synth, { ...rumble, length: 0.3 + force * 0.5, loud: 0.5 })
    },
    flat(synth, force) {
      noise(synth, { filter: "lowpass", from: 800, length: 0.09, loud: 0.6 })
      tone(synth, {
        from: vary(170),
        to: 55,
        length: 0.16,
        loud: 0.4 + force * 0.2,
      })
    },
    breaks(synth) {
      for (let i = 0; i < 5; i += 1) {
        knock(synth, 320 + i * 60, 0.3 - i * 0.045, i * 0.035)
      }
    },
  },
}
