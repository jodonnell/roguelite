import { glow, tinkle } from "../glass"
import { pitchOf } from "../scale"
import { bell, later, noise, type Synth, tone } from "../synth"

/** A light flies from who has fallen to the family's window. */
export const flyLight = (synth: Synth) => {
  const flight = { attack: 0.5, hold: 0.35, length: 0.5 }
  const wobble = { rate: 6, depth: 9 }
  tone(synth, { from: 440, to: 880, wobble, loud: 0.09, ...flight })
  noise(synth, { from: 1200, to: 2400, q: 6, loud: 0.06, ...flight })
  // Sparks fall off it on its way.
  for (let i = 0; i < 9; i += 1) {
    tinkle(later(synth, 0.15 + i * 0.13), 1, 0.02 + i * 0.003)
  }
}

/** It is there, and one more pane is alight for good. */
export const landLight = (synth: Synth, hasWon: boolean) => {
  bell(synth, { pitch: pitchOf("D5"), length: 1.5, loud: 0.17 })
  const chord = hasWon ? ["D4", "A4", "F5", "A5", "D6"] : ["D4", "A4", "F5"]
  chord.forEach((note, i) => {
    glow(later(synth, i * 0.07), pitchOf(note), 0.13, 1)
  })
  if (hasWon) tinkle(later(synth, 0.4), 5, 0.04)
}
