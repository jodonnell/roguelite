import { noise, tone } from "../synth"
import type { FindVoice } from "./voice"

export const dragonsLeftovers: FindVoice = {
  /** A burp, which catches fire. */
  opens(synth) {
    const burp = { attack: 0.012, hold: 0.05, length: 0.13, cutoff: 900 }
    const wobble = { rate: 34, depth: 26 }
    const down = { from: 128, to: 88, loud: 0.234 }
    tone(synth, { type: "sawtooth", wobble, ...down, ...burp })
    const fire = { after: 0.07, attack: 0.05, hold: 0.06, length: 0.34 }
    noise(synth, { from: 600, to: 2100, q: 0.6, loud: 0.195, ...fire })
    noise(synth, { filter: "lowpass", from: 420, loud: 0.169, ...fire })
  },
}
