import { beats, breath, flap, flick, squeak } from "../materials"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A windsock: it takes one breath, much too deep, and then all the roofs hear it. */
export const sockdolager: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    // It flaps about a little.
    if (beat % 4 !== 2) return
    for (const after of [0, 0.17, 0.42]) {
      flap(synth, { pitch: 420, loud: 0.12, after, length: 0.1 })
    }
  },
  windup(synth) {
    breath(synth, {
      from: 240,
      to: 1700,
      attack: 0.84,
      length: 0.08,
      loud: 0.5,
    })
    // The cloth gets tight, and squeaks.
    for (const [i, after] of beats(7, 0.6, 1.5).entries()) {
      const from = 330 + i * 50
      const seam = { after: 0.28 + after, length: 0.06, loud: 0.09 + i * 0.012 }
      squeak(synth, { from, to: from * 1.25, ...seam })
    }
  },
  strike(synth) {
    // It howls around the chimneys for as long as it blows.
    const howl = { attack: 0.3, hold: 1.7, length: 0.6 }
    noise(synth, { from: 480, to: 760, q: 2.2, loud: 0.34, ...howl })
    noise(synth, { from: 1300, to: 900, q: 0.7, loud: 0.13, ...howl })
    const wobble = { rate: 1.7, depth: 38 }
    tone(synth, { from: 392, to: 440, wobble, loud: 0.06, ...howl })
    for (const after of beats(15, 2.2)) {
      flap(synth, { pitch: 640, loud: 0.13, after, length: 0.07 })
    }
  },
  rest(synth, { attack }) {
    if (attack === "empty") return
    breath(synth, { from: 700, to: 260, attack: 0.05, length: 0.4, loud: 0.2 })
  },
  hit(synth) {
    flap(synth, { pitch: 700, loud: 0.42, length: 0.1 })
    tone(synth, { from: vary(262, 0.05), to: 175, length: 0.1, loud: 0.22 })
  },
  fell(synth) {
    const sigh = { attack: 0.03, length: 0.55, loud: 0.2 }
    squeak(synth, { from: 660, to: 165, ...sigh })
  },
  antics: {
    /** As from a balloon that nobody has tied up. */
    bursts(synth) {
      const wobble = { rate: 38, depth: 70 }
      const raspberry = { attack: 0.01, hold: 0.35, length: 0.35, loud: 0.17 }
      tone(synth, {
        type: "sawtooth",
        from: 620,
        to: 150,
        cutoff: 1500,
        wobble,
        ...raspberry,
      })
      noise(synth, { from: 1700, to: 420, q: 0.8, ...raspberry, loud: 0.34 })
      for (const after of beats(9, 0.6)) {
        flick(synth, { pitch: 1100, loud: 0.14, after })
      }
    },
  },
}
