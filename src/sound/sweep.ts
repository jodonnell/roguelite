import type { Sweep } from "@/src/sim/sweep"
import { flap, knock, mumble, thump } from "./materials"
import { bar, later, noise, type Synth, tone, vary } from "./synth"

const bristles = (synth: Synth, after: number, loud: number, length = 0.11) => {
  const stroke = { after, attack: 0.035, length, loud, q: 1.1 }
  noise(synth, { from: vary(1150, 0.12), to: 620, ...stroke })
}

/** Somebody tidies up whoever fell. It is an old brush, and it is cross. */
const PARTS: Readonly<Record<Sweep, (synth: Synth) => void>> = {
  comes(synth) {
    // Quick little steps, and a grumble.
    for (let i = 0; i < 9; i += 1)
      bristles(synth, i * 0.12, 0.2 + i * 0.03, 0.05)
    mumble(synth, {
      pitch: 147,
      syllables: 4,
      loud: 0.2,
      after: 0.35,
      bends: 0.75,
    })
  },
  pats(synth) {
    for (const after of [0, 0.19, 0.38]) {
      thump(later(synth, after), 118, 0.34, 0.08, 0.1)
      bristles(synth, after, 0.42, 0.07)
    }
  },
  scoops(synth) {
    // Tin over stone.
    noise(synth, {
      from: 700,
      to: 1300,
      attack: 0.24,
      length: 0.14,
      loud: 0.5,
      q: 2,
    })
    bar(synth, { pitch: 294, after: 0.36, length: 0.24, loud: 0.3 })
    mumble(synth, {
      pitch: 110,
      syllables: 1,
      apart: 0.24,
      loud: 0.34,
      after: 0.42,
    })
  },
  /** Up and away, and it is a long way down. */
  flings(synth) {
    flap(synth, { pitch: 900, loud: 0.62, length: 0.14 })
    const whistle = { after: 0.08, loud: 0.17 }
    tone(synth, { from: 440, to: 1175, attack: 0.05, length: 0.26, ...whistle })
    tone(synth, {
      from: 1175,
      to: 294,
      after: 0.4,
      attack: 0.05,
      length: 0.5,
      loud: 0.13,
    })
    for (const [i, after] of [0.98, 1.08, 1.14, 1.26].entries()) {
      bar(synth, {
        pitch: vary(494, 0.2),
        after,
        length: 0.12,
        loud: 0.13 - i * 0.02,
      })
    }
  },
  leaves(synth) {
    for (const after of [0, 0.17])
      knock(synth, { pitch: 262, loud: 0.3, after })
    for (let i = 0; i < 7; i += 1) {
      bristles(synth, 0.34 + i * 0.12, 0.3 - i * 0.035, 0.05)
    }
  },
}

export const playSweep = (synth: Synth, what: Sweep) => PARTS[what](synth)
