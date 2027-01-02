import { goose } from "../foes/eiderdowager"
import { beats, breath, flap, flick, knock, mumble } from "../materials"
import { bar, noise, tone, vary } from "../synth"
import type { LordSound } from "./sound"

export const eiderdowager: LordSound<"eiderdowager"> = {
  piece: "eiderdowager",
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
  shots: {
    honk: (synth) => goose(synth, vary(247, 0.03), 0.2),
    pillow(synth) {
      noise(synth, { from: 620, to: 180, length: 0.16, loud: 0.34 })
      tone(synth, { from: 147, to: 82, length: 0.1, loud: 0.26 })
    },
    quill(synth) {
      flick(synth, { pitch: 1500, loud: 0.34 })
      knock(synth, { pitch: 520, loud: 0.17, length: 0.03 })
    },
    button: (synth) =>
      bar(synth, { pitch: vary(880, 0.05), length: 0.07, loud: 0.2 }),
    down: (synth) => flap(synth, { pitch: 900, loud: 0.13, length: 0.06 }),
  },
}
