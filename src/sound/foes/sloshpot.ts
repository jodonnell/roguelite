import { bell, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** In seconds after it has begun: as it is seen to shut its eyes. */
const LAST_SIGN_AT = 1

const bubbles = (synth: Synth, after: number) => {
  for (let i = 0; i < 2; i += 1) {
    const from = vary(420 + i * 160, 0.12)
    const shape = { after: after + i * 0.06, attack: 0.008, length: 0.05 }
    tone(synth, { from, to: from * 1.9, loud: 0.1, ...shape })
  }
}

/** A pot of jam: it gulps up all that it has, and throws it. */
export const sloshpot: Partial<FoeVoice> = {
  windup(synth) {
    // Both lids go up.
    for (const after of [0, 0.05])
      bell(synth, {
        pitch: vary(920, 0.04),
        after,
        length: 0.09,
        loud: 0.14,
        bent: 0.05,
      })
    // Its jam climbs out in three gulps, each of them larger.
    for (let i = 0; i < 3; i += 1) {
      const from = vary(150 + i * 40, 0.05)
      const shape = { after: 0.17 + i * 0.2, attack: 0.03, length: 0.13 }
      tone(synth, { from, to: from * 2.3, loud: 0.24 + i * 0.05, ...shape })
      bubbles(synth, 0.22 + i * 0.2)
    }
    // It holds all that up, and can hardly do so.
    const wobble = { rate: 11, depth: 14 }
    const strain = { after: 0.76, attack: 0.2, length: 0.08, loud: 0.15 }
    tone(synth, { from: 230, to: 300, wobble, ...strain })
    // The last sign: the ball opens its eyes.
    const eep = { after: LAST_SIGN_AT, attack: 0.01, length: 0.1, loud: 0.3 }
    tone(synth, { from: 620, to: 1180, ...eep })
  },
  strike(synth) {
    // The swing, the smack with which it leaves, and a lid that shuts too late.
    noise(synth, { from: 300, to: 1700, attack: 0.03, length: 0.2, loud: 0.3 })
    tone(synth, { from: 170, to: 680, after: 0.03, length: 0.15, loud: 0.44 })
    bell(synth, {
      pitch: 760,
      after: 0.15,
      length: 0.14,
      loud: 0.2,
      bent: 0.05,
    })
  },
  // Nothing but glass, and its breath.
  rest(synth) {
    bell(synth, { pitch: 410, length: 0.3, loud: 0.12, bent: 0.03 })
    noise(synth, { from: 900, to: 320, attack: 0.1, length: 0.34, loud: 0.1 })
  },
  antics: {
    // It bubbles in its sleep, as a pot on a small flame.
    snores(synth) {
      for (let i = 0; i < 3; i += 1) {
        const from = vary(120 + i * 18, 0.06)
        const shape = { after: i * 0.17, attack: 0.03, length: 0.1 }
        tone(synth, { from, to: from * 1.6, loud: 0.05, ...shape })
      }
    },
    // It chokes on its own jam, and its lid rattles.
    wakes(synth) {
      tone(synth, { from: 130, to: 480, length: 0.12, loud: 0.26 })
      for (let i = 0; i < 3; i += 1) {
        const rattle = { after: 0.1 + i * 0.06, length: 0.06, loud: 0.12 }
        bell(synth, { pitch: vary(980, 0.05), bent: 0.05, ...rattle })
      }
    },
  },
  hit(synth) {
    // Fired clay.
    bell(synth, {
      pitch: vary(690, 0.06),
      length: 0.16,
      loud: 0.22,
      bent: 0.06,
    })
  },
}
