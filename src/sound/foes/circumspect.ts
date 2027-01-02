import { beats, boing, chime, click, creak, knock, squeak } from "../materials"
import { later, noise, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** Compasses: a screw that is turned, notch by notch, and then a pencil in a hurry. */
export const circumspect: Partial<FoeVoice> = {
  windup(synth) {
    beats(11, 0.92, 1.5).forEach((after, i) => {
      click(synth, { pitch: 520 + i * 62, loud: 0.15 + i * 0.01, after })
    })
    const strain = { length: 0.3, attack: 0.5, loud: 0.13 }
    creak(synth, { from: 170, to: 330, after: 0.2, ...strain })
  },
  strike(synth) {
    // Once around, and the lead is pressed hard.
    const scratch = { attack: 0.05, length: 0.4, loud: 0.42, q: 1.6 }
    noise(synth, { from: 1500, to: 3400, ...scratch })
    const body = { attack: 0.06, length: 0.34, loud: 0.16 }
    squeak(synth, { from: 340, to: 720, ...body })
    knock(synth, { pitch: 380, loud: 0.4, after: 0.42 })
  },
  rest(synth) {
    // It comes down on both feet again, one after the other.
    knock(synth, { pitch: 300, loud: 0.2 })
    knock(synth, { pitch: 250, loud: 0.2, after: 0.13 })
  },
  hit(synth) {
    chime(synth, vary(880, 0.06), 0.3, 0.16)
    knock(synth, { pitch: vary(520, 0.06), loud: 0.3 })
  },
  fell(synth) {
    // The point breaks. Then a leg falls over, and after a while the other.
    click(synth, { pitch: 1500, loud: 0.4, after: 0.03 })
    boing(synth, { from: 620, to: 250, loud: 0.2, after: 0.08, length: 0.35 })
    for (const after of [0.28, 0.48]) {
      chime(later(synth, after), vary(700, 0.12), 0.16, 0.2)
      knock(synth, { pitch: vary(330, 0.1), loud: 0.2, after })
    }
  },
}
