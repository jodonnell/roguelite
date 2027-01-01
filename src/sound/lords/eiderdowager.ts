import { beats, breath, flap, mumble } from "../materials"
import type { LordSound } from "./sound"

export const eiderdowager: LordSound = {
  piece: "stairs",
  warnings: {
    hem: 0.94,
    honk: 0.99,
    leak: 0.55,
    moult: 1.6,
    pillows: 1.18,
    quills: 0.71,
    tuck: 0.84,
  },
  door: {
    evened: 1.7,
    /** Somebody shakes out her feathers, or snores a little. */
    through(synth, beat) {
      if (beat % 2 === 1) {
        breath(synth, {
          from: 260,
          to: 520,
          attack: 0.5,
          length: 0.2,
          loud: 0.2,
        })
        const out = { after: 0.9, attack: 0.1, length: 0.6, loud: 0.16 }
        breath(synth, { from: 480, to: 200, ...out })
        return
      }
      for (const [i, after] of beats(5, 0.7).entries()) {
        flap(synth, { pitch: 640 + i * 30, after, length: 0.13, loud: 0.26 })
      }
    },
    opens(synth) {
      for (const after of beats(7, 0.6, 1.5)) {
        flap(synth, { pitch: 900, after, length: 0.12, loud: 0.3 })
      }
      const honk = { pitch: 330, syllables: 1, after: 0.62, apart: 0.24 }
      mumble(synth, { ...honk, loud: 0.12, cutoff: 1100 })
    },
  },
}
