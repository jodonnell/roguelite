import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A page that is unfolded, creased three times, and held tight. Then it ticks, and is off. */
export const leaflet: Partial<FoeVoice> = {
  windup(synth) {
    const start = { length: 0.06, loud: 0.16 }
    tone(synth, { type: "triangle", from: 760, to: 1240, ...start })
    // All of it comes open.
    const opens = { after: 0.11, attack: 0.12, length: 0.14, loud: 0.3, q: 1 }
    noise(synth, { from: 700, to: 2700, ...opens })
    ;[0.13, 0.18, 0.24].forEach((after, i) => {
      const from = 2200 + i * 500
      noise(synth, { from, after, length: 0.025, loud: 0.2, q: 2.4 })
    })
    // A thumbnail goes along each crease.
    ;[0.38, 0.46, 0.54].forEach((after, i) => {
      const crease = { after, length: 0.045, loud: 0.36, q: 2 }
      noise(synth, { from: 1500 + i * 450, to: 2600 + i * 500, ...crease })
      const knock = { after, length: 0.04, loud: 0.16 }
      tone(synth, { type: "triangle", from: 420 + i * 110, ...knock })
    })
    const strain = { after: 0.6, attack: 0.3, length: 0.08, loud: 0.13 }
    tone(synth, { type: "triangle", from: 460, to: 940, ...strain })
  },
  strike(synth) {
    const skip = { length: 0.13, loud: 0.13 }
    tone(synth, { type: "triangle", from: vary(620), to: 1250, ...skip })
    noise(synth, { from: 2900, to: 900, length: 0.24, loud: 0.24, q: 0.9 })
  },
  rest(synth) {
    // Its point goes in, and the rest of it hums after that, as an arrow does.
    noise(synth, { from: 900, to: 300, length: 0.07, loud: 0.3 })
    for (let i = 0; i < 4; i += 1) {
      const hum = {
        after: 0.03 + i * 0.06,
        length: 0.05,
        loud: 0.12 - i * 0.025,
      }
      tone(synth, { type: "triangle", from: i % 2 ? 250 : 310, ...hum })
    }
  },
  hit(synth) {
    noise(synth, { from: vary(2300, 0.1), length: 0.06, loud: 0.24, q: 0.8 })
  },
  antics: {
    /** The same last sign each time: two ticks, and then it lets go. */
    sign(synth) {
      for (const after of [0, 0.07]) {
        noise(synth, { from: 4200, after, length: 0.02, loud: 0.3, q: 3 })
        const tick = { after, length: 0.045, loud: 0.2 }
        tone(synth, { type: "triangle", from: 1480 + after * 4000, ...tick })
      }
    },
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
}
