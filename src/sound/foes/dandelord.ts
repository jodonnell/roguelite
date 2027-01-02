import { beats, breath, flick, mumble, pop } from "../materials"
import { noise, tone } from "../synth"
import type { FoeVoice } from "./voice"

/** A vain dandelion: one very long breath in, and all its hair goes out. */
export const dandelord: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    // Two notes, that go up: it is pleased with what it sees.
    if (beat % 5 !== 2) return
    const hum = { attack: 0.08, hold: 0.1, length: 0.16, loud: 0.06 }
    const wobble = { rate: 6, depth: 4 }
    tone(synth, { type: "triangle", from: 294, wobble, ...hum })
    tone(synth, { type: "triangle", from: 392, after: 0.3, wobble, ...hum })
  },
  windup(synth) {
    breath(synth, {
      from: 320,
      to: 1500,
      attack: 0.66,
      length: 0.1,
      loud: 0.16,
    })
    // It sings a scale the while, as it knows how it looks: and then holds the last note.
    const wobble = { rate: 5.5, depth: 9 }
    for (const [i, from] of [294, 349, 440].entries()) {
      const sung = { after: i * 0.19, attack: 0.05, length: i < 2 ? 0.13 : 0.3 }
      tone(synth, { type: "triangle", from, wobble, ...sung, loud: 0.3 })
    }
  },
  strike(synth) {
    noise(synth, {
      from: 1700,
      to: 600,
      attack: 0.02,
      length: 0.24,
      loud: 0.38,
    })
    for (const after of beats(6, 0.3))
      flick(synth, { pitch: 2300, loud: 0.09, after })
  },
  rest(synth, { attack }) {
    if (attack === "blown") return
    mumble(synth, { pitch: 230, syllables: 2, loud: 0.1, after: 0.15 })
  },
  hit(synth) {
    noise(synth, { from: 1200, to: 700, q: 0.6, length: 0.1, loud: 0.3 })
    tone(synth, { from: 330, to: 250, length: 0.1, loud: 0.24 })
  },
  fell(synth) {
    const sigh = { after: 0.06, attack: 0.05, length: 0.4, loud: 0.14 }
    tone(synth, { from: 440, to: 196, wobble: { rate: 5, depth: 12 }, ...sigh })
  },
  antics: {
    puffs(synth) {
      breath(synth, {
        from: 1200,
        to: 700,
        attack: 0.02,
        length: 0.12,
        loud: 0.26,
      })
    },
    /** Bald! */
    blown(synth) {
      noise(synth, {
        from: 800,
        to: 2300,
        attack: 0.03,
        length: 0.18,
        loud: 0.36,
      })
      pop(synth, { pitch: 300, loud: 0.24, after: 0.06 })
      const gasp = { after: 0.16, attack: 0.09, length: 0.16, loud: 0.2 }
      tone(synth, { type: "triangle", from: 392, to: 784, ...gasp })
      breath(synth, { from: 700, to: 1700, ...gasp })
    },
  },
}
