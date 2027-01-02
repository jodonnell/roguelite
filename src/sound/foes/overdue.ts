import { WINDUP } from "@/src/sim/foes/overdue"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** When its hands become claws, in seconds: the same long before it lets go as is seen. */
const SIGN = WINDUP.coils / STEPS_PER_SECOND

/** A librarian's ghost: it clicks its tongue at you twice, and then it moans. */
export const overdue: Partial<FoeVoice> = {
  idle(synth, { isLaden }) {
    if (!isLaden) return
    // It titters, and your gold jingles as it goes: so it can be found by ear.
    for (let i = 0; i < 4; i += 1) {
      const from = 740 - i * 55
      const titter = { after: i * 0.075, length: 0.045, loud: 0.12 }
      tone(synth, { from, to: from * 1.25, ...titter })
      const jingle = { after: 0.03 + i * 0.09, length: 0.04, loud: 0.045 }
      tone(synth, { type: "triangle", from: vary(2500, 0.12), ...jingle })
    }
  },
  windup(synth) {
    for (const after of [0, 0.13]) {
      const tsk = { after, attack: 0.002, length: 0.032, loud: 0.34, q: 2 }
      noise(synth, { from: 2700, to: 3500, ...tsk })
    }
    // It rears up, and its train rustles after it.
    const wobble = { rate: 7, depth: 20 }
    const moan = { after: 0.2, attack: 0.3, hold: 0.3, length: 0.14 }
    tone(synth, { from: 240, to: 560, wobble, loud: 0.24, ...moan })
    noise(synth, { from: 480, to: 1120, q: 5, loud: 0.13, ...moan })
    // The last sign: it draws its breath in, and that is cut off.
    const gasp = { after: SIGN, attack: 0.17, length: 0.03 }
    noise(synth, { from: 900, to: 3400, q: 1.6, loud: 0.36, ...gasp })
    tone(synth, { from: 560, to: 880, loud: 0.15, ...gasp })
  },
  strike(synth) {
    const sweep = { attack: 0.12, hold: 0.2, length: 0.36 }
    noise(synth, { from: 900, to: 480, loud: 0.24, q: 0.8, ...sweep })
    const wobble = { rate: 7, depth: 14 }
    tone(synth, { from: 520, to: 260, loud: 0.14, wobble, ...sweep })
  },
  rest(synth) {
    // All of its breath goes out of it, in three puffs.
    for (const i of [0, 1, 2]) {
      const puff = { after: 0.12 + i * 0.25, attack: 0.05, length: 0.14 }
      const loud = 0.15 - i * 0.03
      noise(synth, { from: 1300 - i * 150, to: 500, q: 1.1, loud, ...puff })
      tone(synth, { from: 330 - i * 30, to: 220, loud: loud / 2, ...puff })
    }
  },
  hit(synth) {
    noise(synth, { from: 800, length: 0.09, loud: 0.2, q: 0.7 })
    const from = vary(415, 0.05)
    tone(synth, { from, to: from * 0.8, length: 0.2, loud: 0.17 })
  },
  fell(synth) {
    const wobble = { rate: 9, depth: 16 }
    const sigh = { after: 0.08, attack: 0.05, length: 0.5, loud: 0.16 }
    tone(synth, { from: 560, to: 185, wobble, ...sigh })
  },
}
