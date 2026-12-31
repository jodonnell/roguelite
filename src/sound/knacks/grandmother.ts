import { bell, noise, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** Thin steel and tight thread: she makes little noise, and all of it is high. */
export const grandmother: KnackSounds = {
  /** It pings only when the tip has hit, so that a good distance is heard. */
  tip(synth) {
    bell(synth, { pitch: vary(1568, 0.02), length: 0.45, loud: 0.2 })
    noise(synth, { from: 5200, q: 2, length: 0.04, loud: 0.14 })
  },
  evade(synth) {
    noise(synth, { from: 1400, to: 4200, q: 1.5, length: 0.13, loud: 0.16 })
  },
  riposte(synth) {
    noise(synth, { from: 2600, to: 7000, q: 2, length: 0.1, loud: 0.24 })
    bell(synth, { pitch: 1047, length: 0.8, loud: 0.3 })
    bell(synth, { pitch: 1568, after: 0.06, length: 0.9, loud: 0.26 })
  },
  throw(synth) {
    noise(synth, { from: 1800, to: 3600, q: 3, length: 0.08, loud: 0.13 })
  },
  sew(synth) {
    tone(synth, { from: vary(900), to: 1250, length: 0.05, loud: 0.1 })
  },
  /** A string that is plucked, and goes up as it gets tight. */
  tug(synth) {
    const string = { type: "triangle", length: 0.16 } as const
    tone(synth, { ...string, from: 220, to: 392, loud: 0.24 })
  },
  hang(synth) {
    const string = { type: "triangle", length: 0.24 } as const
    tone(synth, { ...string, from: 294, to: 440, loud: 0.2 })
    noise(synth, { from: 700, length: 0.05, loud: 0.12 })
  },
}
