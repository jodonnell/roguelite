import { foes, type FoeName } from "@/src/sim/foes"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** The width of a foe whose voice is neither high nor low. */
const MIDDLING = 80

/** The voice of a foe that has none of its own: the larger, the lower. */
export const plainVoice = (foe: FoeName): FoeVoice => {
  const pitch = 170 * Math.sqrt(MIDDLING / foes[foe].width)
  return {
    windup(synth) {
      const from = vary(pitch)
      const wobble = { rate: 17, depth: from / 9 }
      const shape = { attack: 0.35, length: 0.2, loud: 0.13, cutoff: 1400 }
      tone(synth, { type: "sawtooth", from, to: from * 2, wobble, ...shape })
    },
    strike(synth) {
      noise(synth, { from: 1500, to: 320, length: 0.24, loud: 0.3, q: 1.2 })
      tone(synth, { from: pitch * 2, to: pitch * 0.7, length: 0.2, loud: 0.2 })
    },
    clang(synth) {
      tone(synth, { from: vary(390), to: 330, length: 0.12, loud: 0.26 })
      noise(synth, { from: 1500, q: 0.8, length: 0.03, loud: 0.24 })
    },
    hit(synth) {
      noise(synth, { from: vary(pitch * 6, 0.1), length: 0.09, loud: 0.3 })
    },
  }
}
