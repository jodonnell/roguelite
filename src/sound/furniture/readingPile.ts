import { noise, vary } from "../synth"
import { boom, creak } from "./matter"
import type { FurnitureVoice } from "./voice"

const BOOKS = 5

export const readingPile: FurnitureVoice = {
  told: {
    /** The leather of its back complains, for as long as it can't decide. */
    wobbles(synth) {
      const back = { from: 210, to: 480, loud: 0.8 }
      creak(synth, { length: 0.26, slips: [18, 30], ...back })
      creak(synth, { after: 0.34, length: 0.36, slips: [16, 44], ...back })
    },
    slams(synth, { nth }) {
      // Each is lower than the last, as it has more under it.
      const book = nth % BOOKS
      const loud = 0.4 + book * 0.05
      const length = 0.16 + book * 0.06
      boom(synth, { pitch: 96 / 1.19 ** book, loud }, length)
      const clap = { attack: 0.001, length: 0.05, loud: 0.26, q: 0.6 }
      noise(synth, { from: vary(1500 - book * 190, 0.08), ...clap })
      if (book < BOOKS - 1) return
      // And all the dust of the years.
      const dust = { after: 0.12, attack: 0.1, length: 0.5, loud: 0.07 }
      noise(synth, { from: 2400, to: 1200, q: 0.6, ...dust })
    },
  },
}
