import { bell, noise, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** Stone on stone, and a big belly behind it. The flour is still plain. */
export const miller: KnackSounds = {
  // The stone is over his head, and then he can't get it any further.
  wound(synth) {
    tone(synth, { from: vary(150), to: 210, length: 0.12, loud: 0.2 })
    noise(synth, { from: 420, to: 700, length: 0.12, loud: 0.14 })
  },
  full(synth) {
    bell(synth, { pitch: 330, length: 0.5, loud: 0.3, bent: 0.02 })
    tone(synth, { from: 120, to: 240, length: 0.2, loud: 0.26 })
  },
  quake(synth) {
    tone(synth, { from: 95, to: 32, length: 0.7, loud: 0.8 })
    const rubble = { filter: "lowpass", from: 900, to: 120 } as const
    noise(synth, { ...rubble, length: 0.6, loud: 0.5 })
    noise(synth, { ...rubble, after: 0.16, length: 0.5, loud: 0.24 })
  },
  crash(synth) {
    tone(synth, { from: vary(170), to: 60, length: 0.18, loud: 0.45 })
    noise(synth, { from: 800, to: 250, length: 0.14, loud: 0.35 })
  },
  bowled(synth) {
    tone(synth, { from: vary(260), to: 110, length: 0.12, loud: 0.36 })
    noise(synth, { from: 1100, length: 0.07, loud: 0.28 })
  },
}
