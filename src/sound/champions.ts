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
    masonry(synth) {
      tone(synth, { from: vary(130, 0.1), to: 45, length: 0.22, loud: 0.42 })
      noise(synth, { from: 1100, to: 220, length: 0.3, loud: 0.34, q: 0.6 })
    },
    rubble(synth) {
      noise(synth, { from: 1500, to: 380, length: 0.26, loud: 0.3, q: 0.6 })
      tone(synth, { from: 210, to: 70, length: 0.12, loud: 0.26 })
    },
    pip(synth) {
      const from = vary(420, 0.12)
      tone(synth, { from, to: from * 1.7, length: 0.09, loud: 0.16 })
      noise(synth, { from: 900, to: 400, length: 0.08, loud: 0.12, q: 0.8 })
    },
    sprout(synth) {
      noise(synth, { from: 3000, to: 900, length: 0.14, loud: 0.22, q: 1 })
      const from = vary(620, 0.08)
      tone(synth, { from, to: from * 1.5, length: 0.1, loud: 0.18 })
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

/** Iron on stone, on all sides at once. */
export const playGatesShut = (synth: Synth) => {
  tone(synth, { from: 120, to: 42, length: 0.35, loud: 0.65, attack: 0.002 })
  noise(synth, { from: 2400, to: 300, length: 0.28, loud: 0.42, q: 0.8 })
  bell(synth, { pitch: 147, length: 0.8, loud: 0.22, bent: 0.08 })
}

export const playGatesOpened = (synth: Synth) => {
  noise(synth, { from: 300, to: 1400, length: 0.5, loud: 0.24, q: 0.9 })
  for (const [i, note] of (["D5", "F#5", "A5", "D6"] as const).entries()) {
    const after = 0.12 + i * 0.09
    bell(synth, { pitch: pitchOf(note), after, length: 0.9, loud: 0.24 })
  }
}

/** Two low calls: the next ones are at the gate. */
export const playWaveComes = (synth: Synth) => {
  for (const [after, note] of [
    [0, "D3"],
    [0.24, "A3"],
  ] as const) {
    tone(synth, {
      type: "sawtooth",
      from: pitchOf(note),
      length: 0.42,
      loud: 0.26,
      attack: 0.04,
      cutoff: 900,
      after,
    })
  }
}

export const playArrived = (synth: Synth) => {
  bell(synth, { pitch: pitchOf("A4"), length: 0.5, loud: 0.18, bent: 0.03 })
  noise(synth, { from: 500, to: 1800, length: 0.16, loud: 0.16, q: 1 })
}

/** Many small blades slide home, one after the other. */
export const playSpikesFold = (synth: Synth) => {
  for (let i = 0; i < 6; i += 1) {
    const after = 0.1 + i * 0.05
    const from = 3400 - i * 260
    noise(synth, { from, to: from / 2, length: 0.09, loud: 0.14, q: 4, after })
  }
  bell(synth, { pitch: pitchOf("D5"), after: 0.42, length: 0.6, loud: 0.12 })
}
