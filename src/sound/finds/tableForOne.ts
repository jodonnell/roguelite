import { pitchOf } from "../scale"
import { bar, bell, noise } from "../synth"
import type { FindVoice } from "./voice"

export const tableForOne: FindVoice = {
  /** A small bell on a counter, and a plate that is put down. */
  acts(synth) {
    bell(synth, { pitch: pitchOf("D6"), length: 0.5, loud: 0.13 })
    bar(synth, { pitch: 1480, after: 0.24, length: 0.12, loud: 0.13 })
    bar(synth, { pitch: 1390, after: 0.3, length: 0.08, loud: 0.07 })
    noise(synth, { from: 900, after: 0.24, length: 0.04, loud: 0.1 })
  },
}
