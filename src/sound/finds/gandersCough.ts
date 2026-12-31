import { noise, tone, vary } from "../synth"
import type { FindVoice } from "./voice"

export const gandersCough: FindVoice = {
  /** A honk, and a cough in the middle of it. */
  comes(synth) {
    for (const [after, pitch] of [
      [0, 330],
      [0.1, 277],
    ]) {
      const from = vary(pitch, 0.04)
      const say = { after, attack: 0.008, length: 0.06, cutoff: 1500 }
      tone(synth, {
        type: "sawtooth",
        from,
        to: from * 0.8,
        loud: 0.15,
        ...say,
      })
      noise(synth, { from: 950, q: 1.1, ...say, loud: 0.16 })
    }
  },
  /** The egg cracks, and it is a wet one. */
  acts(synth) {
    const shell = { attack: 0.001, length: 0.03, loud: 0.32 }
    noise(synth, { from: 2500, q: 0.8, ...shell })
    noise(synth, { from: 1700, q: 0.8, after: 0.04, ...shell })
    const yolk = { after: 0.05, attack: 0.01, length: 0.18 }
    noise(synth, { from: 700, to: 230, q: 2, loud: 0.36, ...yolk })
    tone(synth, { from: 210, to: 78, loud: 0.34, ...yolk })
  },
}
