import { glow, tinkle } from "./glass"
import { pitchOf, rising } from "./scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * What is heard of the upgrades, where a hero does what it couldn't before. Those that
 * fly are in `shots.ts`.
 */

/** The spare egg: a shell cracks twice, and something in it is wide awake. */
export const hatch = (synth: Synth) => {
  for (const after of [0, 0.17]) {
    noise(synth, { from: 2700, q: 0.7, after, length: 0.04, loud: 0.36 })
    bar(synth, { pitch: 1320, after, length: 0.05, loud: 0.17 })
  }
  const peep = { type: "triangle", attack: 0.008, length: 0.05 } as const
  for (const after of [0.3, 0.41]) {
    tone(synth, { from: 1500, to: 2300, after, loud: 0.13, ...peep })
  }
  ;["D4", "A4", "D5", "F5", "A5"].forEach((note, i) =>
    glow(later(synth, 0.36 + i * 0.075), pitchOf(note), 0.17, 0.9),
  )
}

/** The helm that answers. It has been hit, and says so to all. */
export const helm = (synth: Synth) => {
  bell(synth, { pitch: pitchOf("D4"), length: 1, loud: 0.26, bent: 0.012 })
  bar(synth, { pitch: pitchOf("A4"), length: 0.4, loud: 0.13 })
  const wave = { attack: 0.03, length: 0.22, loud: 0.13 }
  noise(synth, { from: 420, to: 1700, q: 0.8, ...wave })
}

/** Grandmother's long look: she has seen enough. */
export const calm = (synth: Synth) => {
  glow(synth, pitchOf("A4"), 0.07, 0.4)
  bar(synth, { pitch: pitchOf("E5"), after: 0.14, length: 0.18, loud: 0.05 })
}

/** Somebody else's pocket: a button gives way, and its coins knock together. */
export const pocket = (synth: Synth) => {
  const button = { attack: 0.001, length: 0.03, loud: 0.17 }
  tone(synth, { type: "triangle", from: 640, to: 1150, ...button })
  ;[4, 6, 5, 7].forEach((step, i) => {
    const pitch = vary(rising(step), 0.006)
    const after = 0.06 + i * 0.036
    bar(synth, { pitch, after, length: 0.08, loud: 0.07 })
  })
}

/** The jar with a loose lid: it rattles, and a small light is off. */
export const stray = (synth: Synth) => {
  for (const after of [0, 0.045]) {
    bar(synth, { pitch: 1150 - after * 3000, after, length: 0.03, loud: 0.11 })
  }
  const off = { after: 0.07, attack: 0.01, length: 0.15, loud: 0.08 }
  const wobble = { rate: 21, depth: 90 }
  tone(synth, { from: 1480, to: 2200, wobble, ...off })
}

/** The bramble garters: thorns go through whatever that is. */
export const scratch = (synth: Synth) => {
  for (let i = 0; i < 4; i += 1) {
    const thorn = { after: i * 0.021, attack: 0.001, length: 0.028 }
    const from = vary(1500 + i * 320, 0.1)
    noise(synth, { from, q: 1.6, loud: 0.34, ...thorn })
  }
  tone(synth, { from: 190, to: 95, length: 0.08, loud: 0.2 })
}

/** Third time's a charm: the swing flies on, and counts to three. */
export const flyingCharm = (synth: Synth) => {
  const off = { attack: 0.04, length: 0.2, loud: 0.13 }
  noise(synth, { from: 900, to: 2600, q: 1.5, ...off })
  ;["D5", "F5", "A5"].forEach((note, i) => {
    const count = { after: i * 0.045, length: 0.14, loud: 0.09 }
    tone(synth, { type: "triangle", from: pitchOf(note), ...count })
  })
  tinkle(later(synth, 0.12), 1, 0.03)
}

/** The careless match is struck, and catches at once. */
export const struckMatch = (synth: Synth, flames: number) => {
  const head = { attack: 0.02, length: 0.05, loud: 0.26 }
  noise(synth, { from: 3300, to: 2300, q: 1.4, ...head })
  const long = 0.2 + flames * 0.04
  const flare = { after: 0.06, attack: 0.05, length: long, loud: 0.17 }
  noise(synth, { from: 520, to: 1500, q: 0.7, ...flare })
  // It crackles for a moment on both sides.
  for (let i = 0; i < 2 + flames; i += 1) {
    const spark = { after: vary(0.2 + i * 0.07, 0.3), length: 0.015 }
    noise(synth, { from: vary(2700, 0.3), q: 3, loud: 0.12, ...spark })
  }
}

/** Second helpings: the firefly is still hungry, and a note higher each time. */
export const hopOn = (synth: Synth, nth: number) => {
  const from = rising(5 + (nth % 4))
  tone(synth, { from, to: from * 1.3, length: 0.12, loud: 0.09 })
}
