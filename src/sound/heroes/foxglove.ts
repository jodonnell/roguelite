import { tone, vary } from "../synth"
import type { Cry } from "./cry"

/** The bells of her flower hat, tumbling down. */
export const foxglove: Cry = (synth) => {
  ;[1760, 1397, 1175, 880].forEach((pitch, i) => {
    const from = vary(pitch, 0.02)
    const shape = { after: i * 0.055, length: 0.3, loud: 0.2 }
    tone(synth, { type: "triangle", from, to: from * 0.93, ...shape })
  })
}
