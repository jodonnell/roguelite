import { noise, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

export const letterGoose: FurnitureVoice = {
  told: {
    /** It honks through paper, as one does on a comb, and flaps off. */
    honk(synth) {
      for (const [after, pitch] of [
        [0, 466],
        [0.13, 523],
      ]) {
        const from = vary(pitch, 0.03)
        const wobble = { rate: 71, depth: from * 0.1 }
        const honk = { after, attack: 0.012, length: 0.1, cutoff: 2600 }
        const down = { from, to: from * 0.84 }
        tone(synth, { type: "square", wobble, loud: 0.13, ...down, ...honk })
        const buzz = { after, attack: 0.01, length: 0.09, loud: 0.09 }
        noise(synth, { from: 3400, q: 1.5, ...buzz })
      }
      for (let i = 0; i < 6; i += 1) {
        const flap = { after: 0.28 + i * 0.075, attack: 0.012, length: 0.04 }
        const loud = 0.15 - i * 0.02
        noise(synth, { from: vary(1350, 0.1), q: 0.8, loud, ...flap })
      }
    },
  },
}
