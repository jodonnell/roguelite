import { bell, noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** The coil under the steeple: it wobbles fast at first, as springs do. */
const spring = (synth: Synth, from: number, to: number, loud: number) => {
  const wobble = { rate: 19, depth: from * 0.13 }
  const coil = { type: "triangle", from, to, wobble } as const
  tone(synth, { ...coil, length: 0.2, loud })
}

/** A little church on a spring, with a little bell in it that never rests. */
export const steeple: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const at = { ...synth, at: synth.at + windupSeconds }
    const from = vary(196, 0.05)
    spring(at, from, from * 2.4, 0.95)
  },
  hit(synth, { streak }) {
    // Each one in a row gets its bell to swing higher.
    const pitch = [880, 1047, 1175, 1397, 1568][Math.min(4, streak)]
    bell(synth, { pitch: vary(pitch, 0.008), length: 0.3, loud: 0.42 })
    noise(synth, { from: 1700, length: 0.03, loud: 0.3 })
  },
  taken(synth) {
    spring(synth, 233, 330, 0.26)
    ;[1175, 1175, 880].forEach((pitch, i) => {
      bell(synth, { pitch, after: 0.2 + i * 0.13, length: 0.5, loud: 0.13 })
    })
  },
}
