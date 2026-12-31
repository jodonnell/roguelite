import { pitchOf } from "./scale"
import { bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * Plain sounds for what champions do, until they get voices of their own.
 */

/** What is heard when something that they throw bursts. */
export const CHAMPION_SHOTS: Readonly<Record<string, (synth: Synth) => void>> =
  {
    ball(synth) {
      noise(synth, { from: 700, to: 160, length: 0.3, loud: 0.42, q: 1.2 })
      tone(synth, { from: 260, to: 70, length: 0.2, loud: 0.3 })
    },
    drop(synth) {
      noise(synth, { from: 1500, to: 420, length: 0.2, loud: 0.2, q: 0.9 })
      tone(synth, { from: 210, to: 90, length: 0.1, loud: 0.2 })
    },
    ember(synth) {
      const from = vary(2600, 0.15)
      noise(synth, { from, to: 900, length: 0.12, loud: 0.14, q: 0.8 })
    },
    note(synth) {
      const from = pitchOf("A5") * vary(1, 0.01)
      tone(synth, { from, length: 0.16, loud: 0.05 })
    },
    star(synth) {
      const pitch = vary(pitchOf("E6"), 0.03)
      bell(synth, { pitch, length: 0.35, loud: 0.12, bent: 0.03 })
    },
    gust(synth) {
      noise(synth, { from: 1200, to: 380, length: 0.2, loud: 0.12, q: 0.7 })
    },
  }

/** An elastic thing of ink comes down, and is off again. */
export const playBounce = (synth: Synth) => {
  const from = vary(150, 0.06)
  tone(synth, { from, to: from * 1.9, length: 0.13, loud: 0.3 })
  noise(synth, { from: 600, length: 0.05, loud: 0.16 })
}

/** Well hit: it goes back faster than it came. */
export const playSentBack = (synth: Synth) => {
  tone(synth, { from: 180, to: 620, length: 0.2, loud: 0.4 })
  noise(synth, { from: 900, to: 3200, length: 0.18, loud: 0.3 })
  bell(later(synth, 0.03), {
    pitch: pitchOf("A5"),
    length: 0.5,
    loud: 0.2,
    bent: 0.01,
  })
}

/** A crown rolls over the floor, and there is a flourish for whoever won it. */
export const playCrownFell = (synth: Synth) => {
  ;["D5", "A5", "D6", "F6", "A6"].forEach((note, i) => {
    const pitch = pitchOf(note)
    bell(synth, { pitch, after: 0.12 + i * 0.07, length: 1.1, loud: 0.16 })
  })
  for (let i = 0; i < 6; i += 1) {
    const after = 0.55 + i * 0.09 * (1 - i * 0.07)
    const pitch = vary(1320, 0.05)
    bell(synth, { pitch, after, length: 0.12, loud: 0.12 - i * 0.015 })
  }
}

/** A full pot comes down hard, and is empty. */
export const playSplash = (synth: Synth) => {
  tone(synth, { from: 170, to: 52, length: 0.2, loud: 0.55, attack: 0.002 })
  noise(synth, { from: 1100, to: 240, length: 0.36, loud: 0.45, q: 1.1 })
}

/** Two hard heads. */
export const playCrash = (synth: Synth) => {
  tone(synth, { from: 260, to: 60, length: 0.22, loud: 0.6, attack: 0.002 })
  for (const [after, pitch] of [
    [0, 196],
    [0.05, 293],
  ] as const) {
    bell(synth, { pitch, after, length: 0.7, loud: 0.26, bent: 0.05 })
  }
}

export const playChime = (synth: Synth) => {
  const pitch = pitchOf("E5")
  bell(synth, { pitch, length: 0.4, loud: 0.2, bent: 0.02 })
}
