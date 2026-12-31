import { pitchOf } from "../scale"
import { bell, noise, type Synth, tone, vary } from "../synth"
import type { FurnitureVoice } from "./voice"

/** The breath of a very large dog, through its nose or its mouth. */
const breath = (
  synth: Synth,
  shape: Readonly<{ attack: number; length: number; loud: number }>,
  [from, to]: readonly [number, number],
) => {
  noise(synth, { from, to, q: 1.1, ...shape })
  const chest = { from: from / 7, to: to / 7, cutoff: 420 }
  tone(synth, { type: "sawtooth", ...chest, ...shape })
}

export const doorstop: FurnitureVoice = {
  told: {
    ring(synth) {
      bell(synth, { pitch: pitchOf("A5"), length: 0.8, loud: 0.13 })
      const again = { after: 0.13, length: 0.7, loud: 0.08 }
      bell(synth, { pitch: vary(pitchOf("A5"), 0.004), ...again })
    },
    /** Somebody has stepped on it. It is asleep, and doesn't mind. */
    huff(synth) {
      breath(synth, { attack: 0.05, length: 0.2, loud: 0.26 }, [560, 380])
      // Its lips flap.
      for (const after of [0.16, 0.21, 0.27]) {
        noise(synth, { from: 260, q: 2, after, length: 0.03, loud: 0.17 })
      }
    },
  },
  /** It yawns as it lifts its head, and sighs as it puts it down. */
  goes(synth, { state }) {
    if (state === "lifts") {
      const wide = { attack: 0.5, length: 0.45, loud: 0.15 }
      breath(synth, wide, [480, 980])
      const whine = { after: 0.45, attack: 0.2, length: 0.3, loud: 0.09 }
      tone(synth, { from: 520, to: 880, ...whine })
    } else {
      breath(synth, { attack: 0.18, length: 0.75, loud: 0.17 }, [820, 300])
    }
  },
}
