import type { FoeName } from "@/src/sim/foes"
import { noise, type Synth, tone, vary } from "./synth"

/** What is heard of what foes do beside their moods, by the word they have for it. */
export const anticSounds: Readonly<
  Partial<Record<FoeName, Readonly<Record<string, (synth: Synth) => void>>>>
> = {
  biter: {
    // Three gulps.
    dips(synth) {
      for (const [i, from] of [210, 180, 240].entries()) {
        const gulp = { after: i * 0.09, length: 0.07, loud: 0.26 }
        tone(synth, { from: vary(from), to: from * 2.4, ...gulp })
      }
    },
  },
  leaflet: {
    // It goes up in one breath, and crackles.
    kindled(synth) {
      const whoosh = { attack: 0.06, length: 0.3, loud: 0.34, q: 0.8 }
      noise(synth, { from: 420, to: 2100, ...whoosh })
      for (let i = 0; i < 6; i += 1) {
        const crackle = { after: 0.1 + i * vary(0.055, 0.3), length: 0.02 }
        noise(synth, { from: vary(3200, 0.3), loud: 0.24, q: 3, ...crackle })
      }
    },
    burnt(synth) {
      const sigh = { attack: 0.05, length: 0.45, loud: 0.2, q: 0.7 }
      noise(synth, { from: 1900, to: 380, ...sigh })
    },
  },
  slipsmith: {
    // Tin on oil: a squeal that slides down.
    skids(synth) {
      const wobble = { rate: 27, depth: 60 }
      const squeal = { length: 0.36, loud: 0.13, cutoff: 2600, wobble }
      tone(synth, { type: "sawtooth", from: vary(980), to: 330, ...squeal })
      noise(synth, { from: 2400, to: 700, length: 0.4, loud: 0.16, q: 2 })
    },
  },
}
