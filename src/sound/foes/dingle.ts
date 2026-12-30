import { pitchOf } from "../scale"
import { noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/**
 * A trill of two notes in turn. No other bell in the game trills: it is the sound of
 * the ward, both when that is laid and when it breaks.
 */
export const trill = (
  synth: Synth,
  notes: readonly [string, string],
  { times, loud, after = 0 }: { times: number; loud: number; after?: number },
) => {
  for (let i = 0; i < times; i += 1) {
    const from = pitchOf(notes[i % 2])
    const strike = { after: after + i * 0.036, attack: 0.002 }
    const fade = loud * (1 - (i / times) * 0.6)
    tone(synth, { from, length: 0.13, loud: fade, ...strike })
    tone(synth, { from: from * 2, length: 0.03, loud: fade * 0.2, ...strike })
  }
}

/** A little bell: it swings to and fro, tick and tock, before it rings. */
export const dingle: Partial<FoeVoice> = {
  windup(synth) {
    ;[0, 0.19, 0.36, 0.51, 0.64, 0.75, 0.85].forEach((after, i) => {
      const from = i % 2 ? 784 : 1047
      const loud = 0.13 + i * 0.016
      tone(synth, { type: "triangle", from, after, length: 0.055, loud })
      noise(synth, { from: 3400, after, length: 0.03, loud: loud * 0.35, q: 3 })
    })
  },
  /** Its strike is the ring itself, which has a sound of its own. */
  strike() {},
  hit(synth) {
    const from = vary(1175, 0.04)
    tone(synth, { type: "triangle", from, length: 0.09, loud: 0.18 })
  },
}
