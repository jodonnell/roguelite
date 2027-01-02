import { beats, breath, flap, knock, mumble } from "../materials"
import { noise, slower, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A pork pie in office: it clears its throat, and then comes the rolling pin. */
export const crumbailiff: Partial<FoeVoice> = {
  windup(quick) {
    const synth = slower(quick, 1.21)
    // Two stuffy coughs, a third, and the pin is put on the floor.
    for (const [after, loud] of [
      [0, 0.26],
      [0.12, 0.3],
    ] as const) {
      mumble(synth, { pitch: 150, syllables: 1, loud, after, cutoff: 800 })
      breath(synth, {
        from: 900,
        to: 500,
        after,
        attack: 0.01,
        length: 0.08,
        loud: 0.3,
      })
    }
    for (const after of [0.28, 0.4, 0.49]) {
      knock(synth, { pitch: 360 + after * 300, loud: 0.3, after })
    }
  },
  strike(synth) {
    // It rolls away, and what comes back is louder.
    for (const [i, after] of beats(14, 1.1).entries()) {
      const away = Math.abs(i - 6) / 7
      const loud = 0.1 + 0.16 * away * (i > 6 ? 1.2 : 1)
      const from = vary(150 + 30 * away, 0.05)
      tone(synth, { from, to: from * 0.8, after, length: 0.07, loud })
      noise(synth, {
        filter: "lowpass",
        from: 520,
        after,
        length: 0.06,
        loud: loud * 0.7,
      })
    }
  },
  rest(synth, { attack }) {
    if (attack !== "lost") return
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
