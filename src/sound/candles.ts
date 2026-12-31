import { pitchOf, rising } from "./scale"
import { bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * Plain sounds for what the candles at the gate do, until they get voices of their
 * own. What gives warning comes well before what it warns of.
 */

const SOUNDS: Readonly<Record<string, (synth: Synth) => void>> = {
  "cousinsCandle comes"(synth) {
    // A little fanfare for himself.
    ;["A4", "A4", "D5", "F5"].forEach((note, i) => {
      const from = pitchOf(note)
      const at = { after: i * 0.09, length: 0.09, loud: 0.13 }
      tone(synth, { type: "square", from, cutoff: 1800, ...at })
    })
  },
  "cousinsCandle snatches"(synth) {
    const pitch = pitchOf("D6") * vary(1, 0.02)
    bell(synth, { pitch, length: 0.2, loud: 0.12, bent: 0.01 })
  },
  "cousinsCandle leaves"(synth) {
    tone(synth, { from: 300, to: 900, length: 0.5, loud: 0.16 })
  },
  "soreLoser sore"(synth) {
    noise(synth, { from: 500, to: 3200, length: 0.4, loud: 0.26, q: 1.6 })
    tone(synth, { type: "sawtooth", from: 150, length: 0.22, loud: 0.16 })
  },
  "stubbornStub rises"(synth) {
    tone(synth, { from: 220, to: 660, length: 0.3, loud: 0.2 })
    bell(later(synth, 0.1), {
      pitch: pitchOf("A5"),
      length: 0.5,
      loud: 0.14,
      bent: 0.03,
    })
  },
  "backtalker struck"(synth) {
    noise(synth, { from: 2600, to: 700, length: 0.16, loud: 0.24, q: 1.1 })
    tone(synth, { from: 420, to: 180, length: 0.14, loud: 0.14 })
  },
  "lodger leaves"(synth) {
    ;["D4", "F4", "A4", "D5"].forEach((note, i) => {
      const at = { after: i * 0.07, length: 0.9, loud: 0.2 }
      bell(synth, { pitch: pitchOf(note), bent: 0.02, ...at })
    })
  },
  "hungryRoom comes"(synth) {
    const wobble = { rate: 9, depth: 14 }
    tone(synth, { from: 62, to: 88, wobble, length: 1, loud: 0.4 })
  },
  "hungryRoom opens"(synth) {
    const wobble = { rate: 13, depth: 12 }
    tone(synth, { from: 96, to: 60, wobble, length: 0.5, loud: 0.36 })
    noise(synth, { from: 340, to: 200, length: 0.4, loud: 0.2 })
  },
  "hungryRoom snaps"(synth) {
    noise(synth, { from: 2200, to: 500, length: 0.08, loud: 0.42 })
    tone(synth, { from: 190, to: 60, length: 0.14, loud: 0.4 })
  },
  "hungryRoom full"(synth) {
    const wobble = { rate: 24, depth: 26 }
    tone(synth, { from: 130, to: 84, wobble, length: 0.36, loud: 0.34 })
  },
  "lastWord falls"(synth) {
    bell(synth, { pitch: pitchOf("D3"), length: 2.6, loud: 0.4, bent: 0.03 })
  },
  "lastWord rises"(synth) {
    ;["D3", "A3", "D4", "F4"].forEach((note, i) => {
      const pitch = pitchOf(note)
      const at = { after: i * 0.05, length: 1.6, loud: 0.24 }
      bell(synth, { pitch, bent: 0.02, ...at })
    })
    noise(synth, { from: 300, to: 2400, length: 0.5, loud: 0.3 })
  },
}

/** What a candle does, by its name and its word for it. Some of it is silent. */
export const playCandle = (synth: Synth, candle: string, what: string) =>
  SOUNDS[`${candle} ${what}`]?.(synth)

/** Each candle at the gate is a step higher than the last. */
export const playCandleLit = (
  synth: Synth,
  { count, isOut }: Readonly<{ count: number; isOut: boolean }>,
) => {
  if (isOut) {
    noise(synth, { from: 1500, to: 500, length: 0.18, loud: 0.2, q: 1.2 })
    return
  }
  noise(synth, { from: 900, to: 2600, length: 0.14, loud: 0.2, q: 1 })
  const pitch = rising(count) / 2
  bell(later(synth, 0.05), { pitch, length: 0.9, loud: 0.2, bent: 0.01 })
}

/** Something for the chronicle: a pane is set into its lead. */
export const playDeed = (synth: Synth) => {
  ;["A4", "D5", "F5", "A5"].forEach((note, i) => {
    const at = { after: i * 0.06, length: 0.8, loud: 0.13 }
    bell(synth, { pitch: pitchOf(note), bent: 0.01, ...at })
  })
}
