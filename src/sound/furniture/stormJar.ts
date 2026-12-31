import { pitchOf } from "../scale"
import { bar, later, noise, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

export const stormJar: FurnitureVoice = {
  told: {
    /** Nothing is in it any more, and one can hear that. */
    chimes(synth) {
      bar(synth, { pitch: pitchOf("A5"), length: 0.6, loud: 0.14 })
      bar(synth, { pitch: pitchOf("E6"), length: 0.4, loud: 0.049 })
    },
    /** Thunder in a bucket: all of it is there, but it is small. */
    thunder(synth) {
      noise(synth, { from: 2300, q: 0.6, length: 0.05, loud: 0.588 })
      for (const [i, after] of [0.03, 0.11, 0.24, 0.42].entries()) {
        const roll = { after: vary(after, 0.15), attack: 0.012, length: 0.2 }
        const loud = 0.616 - i * 0.09
        noise(synth, { from: 265 - i * 24, q: 3.2, loud, ...roll })
        tone(synth, { from: 92 - i * 8, to: 60, loud: loud * 0.7, ...roll })
      }
      bar(synth, { pitch: 466, length: 0.35, loud: 0.182 })
    },
    /** The rain is over, and one bird says so. */
    clears(synth) {
      const bird = later(synth, 0.75)
      for (const [after, from, to] of [
        [0, 2050, 2600],
        [0.13, 2600, 2100],
        [0.24, 2150, 2800],
        [0.72, 2700, 2050],
      ]) {
        const sung = { after, attack: 0.012, length: 0.075, loud: 0.11 }
        tone(bird, { from, to, ...sung })
      }
    },
  },
}
