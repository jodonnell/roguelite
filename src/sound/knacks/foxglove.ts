import { noise, type Synth, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** Glass that is lit from inside: a clear tone with a little of the one above it. */
const glint = (synth: Synth, from: number, loud: number, after = 0) => {
  const shape = { after, attack: 0.003 }
  tone(synth, { from, length: 0.2, loud, ...shape })
  tone(synth, { from: from * 2.76, length: 0.08, loud: loud * 0.4, ...shape })
}
/** Petals that move all at once. */
const petals = (synth: Synth, length: number, loud: number) =>
  noise(synth, { from: vary(1500, 0.1), to: 3200, q: 0.8, length, loud })

export const foxglove: KnackSounds = {
  // Her lights. The small one is heard often, so it is short and soft.
  light(synth) {
    const from = vary(740, 0.04)
    tone(synth, {
      type: "triangle",
      from,
      to: from * 1.6,
      length: 0.09,
      loud: 0.17,
    })
    noise(synth, { from: 2400, to: 4200, q: 1.2, length: 0.07, loud: 0.09 })
  },
  full(synth) {
    glint(synth, 1175, 0.13)
    glint(synth, 1760, 0.15, 0.07)
  },
  "full light"(synth) {
    tone(synth, { from: 180, to: 520, attack: 0.02, length: 0.4, loud: 0.42 })
    const rush = { attack: 0.02, length: 0.35, loud: 0.26, q: 1 }
    noise(synth, { from: 900, to: 3000, ...rush })
    ;[587, 880, 1175].forEach((from, i) => glint(synth, from, 0.13, i * 0.03))
  },
  push(synth) {
    noise(synth, { from: 420, to: 1300, q: 0.8, length: 0.13, loud: 0.36 })
    tone(synth, { from: 210, to: 130, length: 0.1, loud: 0.26 })
  },
  // What a flower does to them. It is to be heard that it was one light before.
  split(synth) {
    const from = vary(988, 0.01)
    ;[1, 1.25, 1.5].forEach((part, i) =>
      glint(synth, from * part, 0.1, i * 0.028),
    )
  },
  grow(synth) {
    tone(synth, { from: 392, to: 784, attack: 0.03, length: 0.24, loud: 0.24 })
    glint(synth, 1568, 0.12, 0.09)
  },
  fade: (synth) => glint(synth, vary(1900, 0.05), 0.03),

  // A blink: she is gone here, and there again.
  left(synth) {
    noise(synth, { from: 3000, to: 700, q: 1.4, length: 0.12, loud: 0.24 })
  },
  blink(synth) {
    tone(synth, { from: 330, to: 990, after: 0.03, length: 0.12, loud: 0.24 })
    petals(synth, 0.16, 0.12)
  },

  // Her garden.
  throw(synth) {
    noise(synth, { from: 900, to: 1900, length: 0.08, loud: 0.16 })
  },
  root(synth) {
    tone(synth, { from: vary(196), to: 330, length: 0.12, loud: 0.26 })
    noise(synth, { from: 700, length: 0.05, loud: 0.14 })
  },
  wither: (synth) => petals(synth, 0.24, 0.07),
  open(synth) {
    glint(synth, vary(659, 0.02), 0.13)
    petals(synth, 0.18, 0.12)
  },
  snap(synth) {
    noise(synth, { from: 1300, to: 500, length: 0.05, loud: 0.34 })
    tone(synth, { from: 300, to: 170, length: 0.09, loud: 0.24 })
  },
  catch(synth) {
    noise(synth, { from: 1100, to: 400, length: 0.08, loud: 0.4 })
    tone(synth, { from: 260, to: 120, length: 0.16, loud: 0.34 })
  },
  swap(synth) {
    tone(synth, { from: 294, to: 1175, length: 0.2, loud: 0.28 })
    petals(synth, 0.26, 0.2)
  },
}
