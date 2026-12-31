import type { Cue } from "../cues"
import { glow, tinkle } from "../glass"
import { pitchOf } from "../scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import { voiceOfWeapon } from "./index"

type Moment =
  "charged" | "toll" | "catch" | "scoop" | "serve" | "found" | "take"

/** What weapons do beside swinging and hitting. */
export const MOMENTS: {
  [Type in Moment]: (synth: Synth, cue: Extract<Cue, { type: Type }>) => void
} = {
  /** The clapper hums: it can't get any stronger, so now is the time. */
  charged(synth) {
    glow(synth, pitchOf("D4"), 0.26, 0.5)
    bar(synth, { pitch: pitchOf("A5"), length: 0.16, loud: 0.13 })
  },
  /** And there is a great bell again around it, for as long as it rings. */
  toll(synth) {
    bell(synth, { pitch: pitchOf("D3"), length: 2.2, loud: 0.5 })
    bell(synth, { pitch: pitchOf("A3"), length: 1.3, loud: 0.17 })
    tone(synth, { from: 110, to: 41, length: 0.35, loud: 0.5 })
  },
  catch(synth) {
    // A pat on a warm crust, and it is glad to be back.
    noise(synth, { from: 800, length: 0.04, loud: 0.17 })
    const glad = { from: vary(392, 0.02), to: 523, length: 0.09, loud: 0.12 }
    tone(synth, { type: "triangle", after: 0.02, ...glad })
  },
  scoop(synth) {
    // It fills up to the brim.
    ;[196, 262, 349, 466].forEach((from, i) => {
      const gulp = { after: i * 0.055, length: 0.05, loud: 0.2 }
      tone(synth, { from, to: from * 1.5, ...gulp })
    })
    bar(synth, { pitch: 698, after: 0.24, length: 0.3, loud: 0.11 })
  },
  serve(synth) {
    const slosh = { attack: 0.04, length: 0.18, loud: 0.26, q: 1.3 }
    noise(synth, { from: 420, to: 1300, ...slosh })
    tone(synth, { from: 260, to: 560, attack: 0.03, length: 0.14, loud: 0.2 })
  },
  found(synth) {
    ;["A4", "D5", "G5"].forEach((note, i) => {
      glow(later(synth, 0.15 + i * 0.13), pitchOf(note), 0.2, 0.7)
    })
    tinkle(later(synth, 0.5), 4, 0.05)
  },
  take(synth, { weapon }) {
    // Out of the ground it comes.
    const drawn = { attack: 0.05, length: 0.08, loud: 0.17, q: 2 }
    noise(synth, { from: 700, to: 1900, ...drawn })
    voiceOfWeapon(weapon)?.taken(later(synth, 0.12))
    if (weapon) return
    // What the hero has always had is taken with two plain notes.
    ;["D5", "A5"].forEach((note, i) => {
      const from = pitchOf(note)
      const known = { after: 0.14 + i * 0.08, length: 0.3, loud: 0.13 }
      tone(synth, { type: "triangle", from, ...known })
    })
  },
}
