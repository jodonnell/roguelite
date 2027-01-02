import { playReady } from "../heroes/ready"
import { boing, breath, creak } from "../materials"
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
    noise(synth, { from: 1500, to: 2600, q: 1.2, length: 0.07, loud: 0.09 })
  },
  full(synth) {
    glint(synth, 880, 0.13)
    playReady(synth, "foxglove")
  },
  "full light"(synth) {
    // What it leans on as it goes, and then the rush of it.
    tone(synth, { from: 150, to: 52, attack: 0.004, length: 0.26, loud: 0.5 })
    tone(synth, { from: 180, to: 520, attack: 0.02, length: 0.4, loud: 0.36 })
    const rush = { attack: 0.02, length: 0.35, loud: 0.26, q: 1 }
    noise(synth, { from: 900, to: 3000, ...rush })
    ;[587, 880, 1175].forEach((from, i) => glint(synth, from, 0.13, i * 0.03))
  },
  push(synth) {
    noise(synth, { from: 420, to: 1300, q: 0.8, length: 0.13, loud: 0.36 })
    tone(synth, { from: 210, to: 84, length: 0.15, loud: 0.38 })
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
  fade: (synth) => glint(synth, vary(1318, 0.05), 0.07),

  // A blink: she is gone here, and there again.
  left(synth) {
    noise(synth, { from: 1500, to: 520, q: 1.4, length: 0.12, loud: 0.24 })
  },
  blink(synth) {
    tone(synth, { from: 330, to: 990, after: 0.03, length: 0.12, loud: 0.24 })
    petals(synth, 0.16, 0.12)
  },

  // Her garden.
  throw(synth) {
    noise(synth, { from: 900, to: 1900, length: 0.08, loud: 0.34 })
  },
  root(synth) {
    tone(synth, { from: vary(196), to: 330, length: 0.12, loud: 0.26 })
    noise(synth, { from: 700, length: 0.05, loud: 0.14 })
  },
  // Somebody falls, and a flower comes of it: two notes up, as of a small bell.
  sow(synth) {
    petals(synth, 0.2, 0.1)
    glint(synth, 784, 0.11, 0.06)
    glint(synth, 1175, 0.12, 0.15)
  },
  // It dries up from the tip down, and lets its petals go.
  wither(synth) {
    creak(synth, { from: 392, to: 220, attack: 0.05, length: 0.1, loud: 0.3 })
    petals(synth, 0.24, 0.05)
  },
  open(synth) {
    glint(synth, vary(659, 0.02), 0.13)
    petals(synth, 0.18, 0.12)
  },
  // The flowers sing with her, a little after her and over her.
  chorus(synth) {
    const from = vary(1108, 0.06)
    tone(synth, {
      from,
      to: from * 1.12,
      after: vary(0.05, 0.5),
      attack: 0.012,
      length: 0.16,
      loud: 0.1,
      wobble: { rate: 9, depth: 14 },
    })
  },
  // Hooks that take hold in a coat, and something that is pleased with itself.
  cling(synth) {
    noise(synth, { from: 2400, to: 1500, q: 2, length: 0.05, loud: 0.3 })
    boing(synth, { from: 330, to: 495, length: 0.14, loud: 0.26, rate: 22 })
  },
  snap(synth) {
    noise(synth, { from: 1300, to: 500, length: 0.05, loud: 0.34 })
    tone(synth, { from: 300, to: 170, length: 0.09, loud: 0.24 })
  },
  catch(synth) {
    noise(synth, { from: 1100, to: 400, length: 0.08, loud: 0.4 })
    tone(synth, { from: 260, to: 120, length: 0.16, loud: 0.34 })
  },
  // The flat of a hand, on somebody who is too large for it.
  slap(synth) {
    noise(synth, { from: 2600, to: 900, q: 0.7, length: 0.06, loud: 0.5 })
    noise(synth, {
      from: 1100,
      to: 420,
      after: 0.012,
      length: 0.12,
      loud: 0.3,
    })
    tone(synth, { from: 240, to: 96, length: 0.14, loud: 0.4 })
    petals(synth, 0.2, 0.1)
  },
  swap(synth) {
    tone(synth, { from: 294, to: 1175, length: 0.2, loud: 0.28 })
    petals(synth, 0.26, 0.2)
  },
  "let go"(synth) {
    creak(synth, { from: 294, to: 196, attack: 0.05, length: 0.16, loud: 0.42 })
    petals(synth, 0.16, 0.07)
  },
  // The fireflies in her lantern go out, meet somebody, and come home.
  send(synth) {
    const hum = { attack: 0.05, length: 0.3, loud: 0.17 }
    tone(synth, { from: 392, to: 784, wobble: { rate: 21, depth: 30 }, ...hum })
    glint(synth, 1175, 0.1, 0.06)
  },
  home(synth) {
    const hum = { attack: 0.05, length: 0.26, loud: 0.15 }
    tone(synth, { from: 698, to: 440, wobble: { rate: 17, depth: 18 }, ...hum })
  },
  met(synth) {
    glint(synth, 880, 0.2)
    glint(synth, 1318, 0.17, 0.06)
  },
  /** She is on her way: a breath in, before the petals burst. */
  leave: (synth) =>
    breath(synth, {
      from: 420,
      to: 1500,
      attack: 0.12,
      length: 0.05,
      loud: 0.34,
    }),
  /** A stalk that is plucked, and throws her up. */
  spring: (synth) =>
    boing(synth, { from: 220, to: 587, length: 0.24, loud: 0.42, rate: 18 }),
}
