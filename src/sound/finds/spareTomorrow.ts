import { pitchOf } from "../scale"
import { later, noise, tone } from "../synth"
import type { FindVoice } from "./voice"

/** A cock, who sings what cocks sing: three short ones, and a long one. */
const CROW = [
  ["A4", 0, 0.07],
  ["D5", 0.13, 0.06],
  ["D5", 0.25, 0.07],
  ["F5", 0.4, 0.42],
] as const

export const spareTomorrow: FindVoice = {
  /** A page is torn off, and it is already morning somewhere. */
  acts(synth) {
    for (let i = 0; i < 9; i += 1) {
      const rip = { after: i * 0.026, attack: 0.001, length: 0.03, loud: 0.34 }
      noise(synth, { from: 1500 + i * 230, q: 0.8, ...rip })
    }
    const far = later(synth, 0.55)
    for (const [note, after, length] of CROW) {
      const from = pitchOf(note)
      const sung = { after, attack: 0.02, hold: length / 2, length }
      const throat = { rate: 27, depth: from * 0.018 }
      const tired = { from, to: length > 0.1 ? from * 0.8 : from }
      const voice = { type: "sawtooth", cutoff: 1500, loud: 0.13 } as const
      tone(far, { wobble: throat, ...tired, ...voice, ...sung })
    }
  },
}
