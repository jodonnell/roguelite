import type { FindName } from "@/src/sim/finds"
import { glow, tinkle } from "../glass"
import { pitchOf } from "../scale"
import { bar, later, noise, type Synth, tone, vary } from "../synth"
import { findVoices } from "./index"

/*
 * What is heard of any find, whichever it is: how it comes, and how it is chosen.
 */

/** Cloth, and something in it that clinks. */
export const bundle = (synth: Synth) => {
  const cloth = { attack: 0.04, length: 0.13, loud: 0.2, q: 0.8 }
  noise(synth, { from: 480, to: 1300, ...cloth })
  ;["D5", "A5", "F5"].forEach((note, i) => {
    const clink = { after: 0.07 + i * 0.075, length: 0.22, loud: 0.11 }
    bar(synth, { pitch: pitchOf(note), ...clink })
  })
  // It lands softly.
  const lands = { after: 0.5, length: 0.1 }
  tone(synth, { from: 260, to: 115, loud: 0.22, ...lands })
  noise(synth, { from: 620, to: 380, loud: 0.13, ...lands })
}

/** Three panes are put down, one after the other. */
export const cards = (synth: Synth) => {
  for (const [i, note] of ["D5", "F5", "A5"].entries()) {
    const at = later(synth, i * 0.08)
    bar(at, { pitch: pitchOf(note), length: 0.16, loud: 0.12 })
    glow(at, pitchOf(note), 0.09, 0.5)
  }
}

/** A finger goes over glass, to the next card. */
export const browse = (synth: Synth) => {
  const slide = { attack: 0.03, length: 0.05 }
  tone(synth, { from: vary(880, 0.01), to: 988, loud: 0.12, ...slide })
  noise(synth, { from: 2700, to: 3300, q: 6, loud: 0.1, ...slide })
}

/** It is yours, for better or worse. */
export const gained = (synth: Synth, find: FindName) => {
  const at = later(synth, findVoices[find]?.gained ? 0.24 : 0)
  findVoices[find]?.gained?.(synth)
  ;["D5", "A5", "D6", "F6"].forEach((note, i) => {
    const pane = { after: i * 0.08, length: 0.8, loud: 0.098 }
    tone(at, { from: pitchOf(note), ...pane })
  })
  for (const note of ["D4", "A4"]) {
    const swell = { attack: 0.12, hold: 0.15, length: 0.7, loud: 0.06 }
    tone(at, { type: "triangle", from: pitchOf(note), ...swell })
  }
  tinkle(later(at, 0.32), 3, 0.045)
}

/** Whoosh, and there is rain on it, though it doesn't rain in here. */
export const umbrella = (synth: Synth) => {
  const open = { attack: 0.07, length: 0.12, loud: 0.28, q: 0.8 }
  noise(synth, { from: 320, to: 1900, ...open })
  const taut = { after: 0.12, length: 0.09, loud: 0.26 }
  tone(synth, { from: 230, to: 140, ...taut })
  for (let i = 0; i < 14; i += 1) {
    const after = vary(0.26 + i * 0.075, 0.1)
    const from = vary(1050, 0.35)
    const drop = { after, attack: 0.001, length: 0.03 }
    const loud = 0.1 * (1 - i / 18)
    tone(synth, { from, to: from * 1.35, loud, ...drop })
    noise(synth, { from: 2600, q: 1.4, loud: loud * 0.5, ...drop })
  }
}
