import { pitchOf } from "../scale"
import { noise, slower, type Synth, tone, vary } from "../synth"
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

/** One little bell of many: it pulls itself up, and whistles as it drops. */
export const dingle: Partial<FoeVoice> = {
  windup(quick) {
    const synth = slower(quick, 1.35)
    // Note by note, and then it holds on.
    ;[1047, 1175, 1319, 1568, 1760].forEach((from, i) => {
      const pull = { after: i * 0.11, length: 0.1, loud: 0.12 + i * 0.015 }
      tone(synth, { type: "triangle", from, ...pull })
      noise(synth, { from: 1800 + i * 300, q: 7, ...pull, loud: 0.12 })
    })
  },
  strike(synth) {
    tone(synth, { from: 2093, to: 784, length: 0.24, loud: 0.18 })
  },
  hit(synth) {
    const from = vary(1175, 0.04)
    tone(synth, { type: "triangle", from, length: 0.09, loud: 0.18 })
  },
}
