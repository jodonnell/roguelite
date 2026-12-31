import { glow } from "../glass"
import { pitchOf, rising } from "../scale"
import { bar, noise } from "../synth"
import { knock } from "./matter"
import type { FurnitureVoice } from "./voice"

/** Up and down with the beam, which goes over the deck and back, twice. */
const HUM = ["D4", "F4", "A4", "C5", "A4", "F4"]

export const lighthouse: FurnitureVoice = {
  told: {
    shines(synth) {
      knock(synth, { pitch: 230, loud: 0.24 })
      const lit = { attack: 0.1, length: 0.25, loud: 0.13 }
      noise(synth, { from: 900, to: 2600, q: 0.8, ...lit })
    },
    /** A short ring for each one, and each on another note. */
    dazzles(synth, { nth }) {
      bar(synth, { pitch: rising(4 + (nth % 6)), length: 0.35, loud: 0.12 })
    },
  },
  goes(synth, { bit }) {
    glow(synth, pitchOf(HUM[bit % HUM.length]), 0.13, 0.62)
  },
}
