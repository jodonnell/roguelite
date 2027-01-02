import { beats, boing, click, flick } from "../materials"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A tape measure that crawls: it takes aim one click after the other. */
export const tapewyrm: Partial<FoeVoice> = {
  windup(synth, attack) {
    if (attack === "reel") {
      // The tape is taut, and hums ever higher. Then all of it comes along.
      const wobble = { rate: 42, depth: 26 }
      const hum = { attack: 0.56, length: 0.12, loud: 0.26, wobble }
      tone(synth, { type: "triangle", from: 294, to: 880, ...hum })
      return
    }
    // As even as a ruler, and each notch is a little higher.
    beats(8, 0.7).forEach((after, i) => {
      click(synth, { pitch: 560 + i * 85, loud: 0.26, after, length: 0.035 })
      flick(synth, { pitch: 1700, loud: 0.12, after: after + 0.03 })
    })
  },
  strike(synth, attack) {
    if (attack === "reel") {
      noise(synth, {
        from: 900,
        to: 2200,
        attack: 0.05,
        length: 0.22,
        loud: 0.3,
      })
      return
    }
    // Steel runs out of its case.
    const out = { attack: 0.03, hold: 0.08, length: 0.14 }
    noise(synth, { from: 1100, to: 2700, q: 3, loud: 0.3, ...out })
    tone(synth, {
      type: "sawtooth",
      from: 180,
      to: 420,
      cutoff: 1200,
      loud: 0.14,
      ...out,
    })
  },
  hit(synth) {
    click(synth, { pitch: vary(700, 0.08), loud: 0.36, length: 0.05 })
    noise(synth, { from: 1300, length: 0.06, loud: 0.26 })
  },
  fell: (synth) =>
    boing(synth, { from: 500, to: 170, after: 0.05, length: 0.4, loud: 0.2 }),
  antics: {
    /** It has hold of the wall. */
    hooks(synth) {
      click(synth, { pitch: 1100, loud: 0.26, length: 0.04 })
      boing(synth, { from: 392, to: 440, length: 0.22, loud: 0.17, rate: 28 })
    },
    snaps(synth) {
      noise(synth, {
        from: 1700,
        q: 0.6,
        attack: 0.001,
        length: 0.05,
        loud: 0.5,
      })
      boing(synth, { from: 700, to: 200, length: 0.3, loud: 0.3, rate: 24 })
    },
  },
}
