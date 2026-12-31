import { type Synth, tone, vary } from "../synth"
import type { FindVoice } from "./voice"

const buzz = (synth: Synth, after: number, length: number, loud: number) => {
  const from = vary(196, 0.08)
  const wobble = { rate: vary(23, 0.2), depth: from * 0.09 }
  const hum = { after, attack: 0.03, length, cutoff: 1500, loud }
  tone(synth, { type: "sawtooth", from, to: from * 1.12, wobble, ...hum })
}

export const pickledBees: FindVoice = {
  /** They were asleep, and blame whoever broke it. */
  acts(synth) {
    buzz(synth, 0, 0.42, 0.13)
    buzz(synth, 0.07, 0.36, 0.11)
    buzz(synth, 0.16, 0.36, 0.09)
  },
  /** One is off, to sting. */
  comes: (synth) => buzz(synth, 0, 0.13, 0.12),
}
