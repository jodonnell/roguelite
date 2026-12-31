import { noise, tone, vary } from "../synth"
import { boom, knock } from "./matter"
import type { FurnitureVoice } from "./voice"

export const spool: FurnitureVoice = {
  told: {
    rolls(synth) {
      knock(synth, { pitch: 330, loud: 0.34 })
      const starts = { after: 0.05, attack: 0.12, length: 0.12, loud: 0.2 }
      noise(synth, { filter: "lowpass", from: 260, to: 480, ...starts })
    },
    /** A thump, and all that silk comes to rest. */
    lands(synth) {
      boom(synth, { pitch: 68, loud: 0.42 }, 0.22)
      ;[0.06, 0.2, 0.31].forEach((after, i) => {
        const silk = {
          after,
          attack: 0.06,
          length: 0.14,
          loud: 0.12 - i * 0.03,
        }
        noise(synth, { from: 3600, to: 5200, q: 0.7, ...silk })
      })
    },
  },
  /** Its rims rumble on the floor, and higher as it gets going. */
  goes(synth, { state, bit }) {
    const speed = state === "stops" ? 0.4 : Math.min(1, 0.3 + bit * 0.07)
    const from = vary(95 + 75 * speed, 0.06)
    tone(synth, { type: "triangle", from, length: 0.1, loud: 0.26 })
    const rumble = { attack: 0.04, hold: 0.1, length: 0.16, loud: 0.2 * speed }
    noise(synth, { from: 260 + 260 * speed, q: 1.4, ...rumble })
    if (bit % 2) return
    knock(synth, { after: 0.02, pitch: 300 + 90 * speed, loud: 0.09 })
  },
}
