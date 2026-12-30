import { bell, noise, vary } from "../synth"
import type { Cry } from "./cry"

/** The teacup that she had with her. */
export const grandmother: Cry = (synth) => {
  bell(synth, { pitch: vary(1480, 0.03), length: 0.35, loud: 0.3, bent: 0.04 })
  for (let i = 0; i < 4; i += 1) {
    const pitch = vary(2300, 0.25)
    const after = 0.07 + i * 0.06
    bell(synth, { pitch, after, length: 0.12, loud: 0.13, bent: 0.09 })
  }
  noise(synth, { from: 5200, length: 0.12, loud: 0.13 })
}
