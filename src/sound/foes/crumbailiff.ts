import { beats, breath, click, flap, knock, mumble, thump } from "../materials"
import { later, noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** When its lid slams shut, as it is seen to: the last sign before it lets go. */
const SLAMS = 0.88
/** What it does with others takes it less long. */
const SHORTER = 0.7

/** A pork pie in office: it boils over, claps its lid shut, and bowls. */
export const crumbailiff: Partial<FoeVoice> = {
  windup(quick, attack) {
    const synth = attack === "roll" ? quick : slower(quick, SHORTER)
    // "Hm?" And it ducks.
    mumble(synth, {
      pitch: 210,
      syllables: 1,
      loud: 0.26,
      bends: 1.5,
      cutoff: 1100,
    })
    knock(synth, { pitch: 190, loud: 0.3, after: 0.17 })
    // It swells, and its lid rattles faster and faster with what boils below it.
    const swells = { after: 0.27, attack: 0.5, length: 0.09 }
    const wobble = { rate: 23, depth: 22 }
    const growl = { from: 98, to: 247, cutoff: 900, wobble, loud: 0.2 }
    tone(synth, { type: "sawtooth", ...growl, ...swells })
    breath(synth, { from: 500, to: 2600, loud: 0.3, ...swells })
    for (const [i, after] of beats(9, 0.5, 1.7).entries()) {
      const pitch = 420 + i * 24
      click(synth, { pitch, loud: 0.1 + i * 0.014, after: 0.32 + after })
    }
    // Clap.
    thump(later(synth, SLAMS), 120, 0.46, 0.12, 0.8)
    knock(synth, { pitch: 300, loud: 0.5, after: SLAMS, length: 0.11 })
    noise(synth, { from: 1700, q: 0.6, after: SLAMS, length: 0.07, loud: 0.4 })
  },
  strike(synth) {
    // The arm comes round, and the pin is on the floor.
    flap(synth, { pitch: 900, loud: 0.34, length: 0.12 })
    knock(synth, { pitch: 130, loud: 0.34, after: 0.04, length: 0.12 })
    // It rolls away, and what comes back is louder.
    for (const [i, after] of beats(14, 1.1).entries()) {
      const away = Math.abs(i - 6) / 7
      const loud = 0.1 + 0.16 * away * (i > 6 ? 1.2 : 1)
      const from = vary(150 + 30 * away, 0.05)
      const shape = { after: 0.06 + after, loud }
      tone(synth, { from, to: from * 0.8, length: 0.07, ...shape })
      noise(synth, {
        filter: "lowpass",
        from: 520,
        length: 0.06,
        ...shape,
        loud: loud * 0.7,
      })
    }
  },
  rest(synth, { attack }) {
    if (attack !== "lost") {
      // Its own pin, in its own belly. Then it sits down, and has to breathe.
      thump(synth, 95, 0.3, 0.14, 0.4)
      mumble(synth, { pitch: 170, syllables: 1, loud: 0.22, bends: 0.6 })
      for (const after of [0.3, 0.62]) {
        const puffs = { attack: 0.1, length: 0.12, loud: 0.13 }
        breath(synth, { from: 900, to: 420, after, ...puffs })
      }
      return
    }
    // Without its mat it is nobody, and says so for as long as it runs.
    const wobble = { rate: 6, depth: 34 }
    const wail = { attack: 0.12, hold: 0.7, length: 0.7, loud: 0.14 }
    tone(synth, { type: "triangle", from: 620, to: 470, wobble, ...wail })
  },
  hit(synth) {
    // Crust, and what is in it.
    noise(synth, { from: vary(1300, 0.12), q: 0.7, length: 0.07, loud: 0.34 })
    tone(synth, { from: 210, to: 120, length: 0.12, loud: 0.3 })
  },
  fell(synth) {
    for (const after of beats(8, 0.4, 0.7)) {
      noise(synth, {
        from: vary(1500, 0.3),
        after: 0.05 + after,
        length: 0.035,
        loud: 0.2,
      })
    }
    flap(synth, { pitch: 600, loud: 0.3, after: 0.34 })
  },
}
