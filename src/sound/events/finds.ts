import { gearSounds } from "../gear"
import { playFind } from "../finds"
import { chime, chimes, thump } from "../materials"
import { pitchOf } from "../scale"
import { soundOfSpell } from "../spells"
import { voiceOfWeapon } from "../weapons"
import { MOMENTS } from "../weapons/moments"
import { later, noise, tone, vary } from "../synth"
import type { Sounds } from "./sounds"

/** What is found, taken up and cast. */
export const soundsOfFinds: Sounds = {
  find: (synth, { find, reach }) => playFind(synth, find, reach),
  nip(synth) {
    const fizz = { length: 0.05, loud: vary(0.24, 0.3), q: 1.4 }
    noise(synth, { from: vary(1900, 0.2), to: 1200, ...fizz })
  },
  bundle(synth) {
    noise(synth, { from: 500, to: 1500, length: 0.14, loud: 0.2 })
    chimes(later(synth, 0.06), ["D5", "F5", "A5"], 0.06, 0.13)
    // It lands softly.
    thump(later(synth, 0.5), 120, 0.2, 0.08, 0.2)
  },
  cards(synth) {
    // Three panes are put down, one after the other.
    for (const [i, note] of ["D5", "F5", "A5"].entries()) {
      const at = later(synth, i * 0.07)
      noise(at, { from: 2200, to: 3400, length: 0.07, loud: 0.12 })
      chime(at, pitchOf(note), 0.1, 0.4)
    }
  },
  browse(synth) {
    tone(synth, { type: "triangle", from: 440, length: 0.05, loud: 0.24 })
    noise(synth, { from: 1700, length: 0.03, loud: 0.1 })
  },
  gained(synth) {
    chimes(synth, ["D5", "A5", "D6", "F6"], 0.08, 0.14, 0.9)
    for (const note of ["D4", "A4"]) {
      const swell = { attack: 0.12, hold: 0.15, length: 0.7, loud: 0.1 }
      tone(synth, { type: "triangle", from: pitchOf(note), ...swell })
    }
  },
  umbrella(synth) {
    const open = { attack: 0.05, length: 0.16, loud: 0.28, q: 0.8 }
    noise(synth, { from: 400, to: 1900, ...open })
    thump(later(synth, 0.13), 140, 0.24, 0.08)
    // And then it drips.
    for (const after of [0.4, 0.56, 0.86]) {
      const drop = { after, length: 0.06, loud: 0.12 }
      const from = vary(1250, 0.15)
      tone(synth, { from, to: from * 1.5, ...drop })
    }
  },
  craft: (synth, { weapon, what, force }) =>
    voiceOfWeapon(weapon)?.crafts?.[what]?.(synth, force),
  ...MOMENTS,
  cast(synth) {
    ;[1175, 1568, 2093].forEach((from, i) => {
      const shape = { after: i * 0.035, length: 0.24, loud: 0.11 }
      tone(synth, { from, to: from * 1.15, ...shape })
    })
  },
  stray(synth) {
    // A lid clicks, and one small light is off.
    noise(synth, { from: 2600, length: 0.02, loud: 0.12 })
    tone(synth, { from: 1568, to: 2093, after: 0.03, length: 0.16, loud: 0.07 })
  },
  spell(synth, { spell, deed }) {
    soundOfSpell(synth, spell, deed)
  },
  ...gearSounds,
}
