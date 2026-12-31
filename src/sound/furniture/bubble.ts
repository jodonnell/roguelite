import { rising } from "../scale"
import { noise, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

/** They come in no order, but in tune. */
const NOTES = [5, 8, 6, 9, 7, 4]

export const bubble: FurnitureVoice = {
  told: {
    pops(synth, { nth }) {
      const from = vary(rising(NOTES[nth % NOTES.length]), 0.006)
      const pop = { attack: 0.002, length: 0.07, loud: 0.13 }
      tone(synth, { from: from * 0.7, to: from, ...pop })
      noise(synth, { from: 3800, length: 0.02, loud: 0.06 })
    },
  },
}
