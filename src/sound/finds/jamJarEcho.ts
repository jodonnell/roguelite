import { noise, tone, vary } from "../synth"
import type { FindVoice } from "./voice"

export const jamJarEcho: FindVoice = {
  /** The hit again, from inside a jar: the glass lets only its own tone out. */
  acts(synth) {
    const from = vary(523, 0.03)
    tone(synth, { from, to: from * 0.96, length: 0.16, loud: 0.084 })
    noise(synth, { from, q: 9, length: 0.12, loud: 0.182 })
  },
}
