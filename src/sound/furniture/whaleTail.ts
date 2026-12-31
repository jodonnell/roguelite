import { pitchOf } from "../scale"
import { noise, type Synth, tone, vary } from "../synth"
import { boom, creak } from "./matter"
import type { FurnitureVoice } from "./voice"

/** An old bone: wooden, but hollow and with a pitch of its own. */
const bone = (synth: Synth, note: string, after: number, loud: number) => {
  const from = pitchOf(note)
  const struck = { after, attack: 0.002, loud }
  tone(synth, { type: "triangle", from, length: 0.2, ...struck })
  tone(synth, { from: from * 3.9, length: 0.04, ...struck, loud: loud * 0.4 })
  noise(synth, { from: from * 5, q: 1.5, length: 0.02, ...struck })
}

/** From the bone that holds it to the fluke. */
const DOWN = ["D5", "C5", "A4", "G4", "F4", "D4", "C4", "A3", "G3"]

export const whaleTail: FurnitureVoice = {
  told: {
    /** The rope parts strand by strand, and the bones go down one by one. */
    cut(synth) {
      noise(synth, { from: 1900, to: 600, length: 0.07, loud: 0.3, q: 0.8 })
      creak(synth, { length: 0.36, from: 380, to: 760, loud: 0.3 })
      DOWN.forEach((note, i) =>
        bone(synth, note, 0.38 + i * 0.05, 0.1 + i * 0.008),
      )
    },
    crash(synth) {
      boom(synth, { pitch: 41, loud: 0.62 }, 0.55)
      // They settle, slower and slower.
      let after = 0.1
      for (const [i, note] of ["A3", "D4", "C4", "F4", "A3", "D3"].entries()) {
        bone(synth, note, after, 0.3 - i * 0.033)
        after += vary(0.07 + i * 0.035, 0.2)
      }
    },
  },
}
