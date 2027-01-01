import { glow, tinkle } from "../glass"
import { chime, chimes, creak, knock, squeak, thump } from "../materials"
import { pitchOf, rising } from "../scale"
import { bell, later, noise, type Synth, tone } from "../synth"
import { turnPage } from "./turns"

/*
 * The end of it all. Most of it is quiet, as people are remembered here: a note for each,
 * and only the lamp is loud.
 */

/** The notes go up with the panes, and begin again before they get shrill. */
const NOTES = 8

const swell = (synth: Synth, notes: readonly string[], loud: number) => {
  for (const note of notes) {
    const shape = { attack: 0.6, hold: 0.7, length: 1.8, loud }
    tone(synth, { type: "triangle", from: pitchOf(note), ...shape })
  }
}

export const belfrySounds: Readonly<
  Record<string, (synth: Synth, lit: number) => void>
> = {
  /** Wind, and somebody who has climbed enough stairs for one day. */
  stair(synth) {
    const wind = { attack: 1.2, hold: 1.2, length: 1.6, loud: 0.07 }
    noise(synth, { from: 300, to: 520, q: 2, ...wind })
    for (let i = 0; i < 5; i += 1) {
      knock(synth, { pitch: 150 - i * 6, loud: 0.3, after: 0.9 + i * 0.5 })
    }
  },
  /** Something large and dark, that hums a little when one is near. */
  bell(synth) {
    swell(synth, ["D3", "A3"], 0.12)
    bell(later(synth, 0.4), { pitch: pitchOf("D3"), length: 3, loud: 0.13 })
  },
  told(synth) {
    glow(synth, pitchOf("D4"), 0.15, 1.2)
    glow(later(synth, 0.16), pitchOf("A4"), 0.11, 1.2)
  },
  others: (synth) => swell(synth, ["F3", "A3", "C4"], 0.09),
  /** A light is there, and one more pane has its color. */
  pane(synth, lit) {
    const pitch = rising(Math.max(0, lit - 1) % NOTES) / 2
    chime(synth, pitch, 0.13, 1.1)
    glow(synth, pitch, 0.07, 0.9)
    tinkle(later(synth, 0.03), 2, 0.025)
  },
  /** The last pane is that of the one who stands there. */
  last(synth) {
    bell(synth, { pitch: pitchOf("D4"), length: 2.4, loud: 0.15 })
    chimes(later(synth, 0.14), ["D4", "F4", "A4", "D5"], 0.16, 0.13, 1.4)
    tinkle(later(synth, 0.5), 6, 0.035)
  },
  /** All of it at once: a bell that no longer tolls, but shines. */
  lamp(synth) {
    swell(synth, ["D3", "A3", "D4", "F4", "A4"], 0.08)
    bell(synth, { pitch: pitchOf("D3"), length: 4, loud: 0.17 })
    const up = ["D4", "F4", "A4", "D5", "F5", "A5", "D6"]
    chimes(later(synth, 0.3), up, 0.13, 0.13, 1.8)
    tinkle(later(synth, 0.8), 12, 0.035)
  },
  /** The castle goes back to where it stood, tower by tower, and isn't sorry. */
  outside(synth) {
    swell(synth, ["D4", "A4"], 0.05)
    ;[2, 2.9, 3.7, 4.5, 5.3].forEach((after, i) => {
      creak(synth, { from: 110, to: 150 + i * 12, loud: 0.13, after })
      thump(later(synth, after + 0.3), 58 + i * 5, 0.26, 0.2)
    })
  },
  /** Many feet on grass, and a warm light over them. */
  road(synth) {
    chimes(synth, ["D4", "F4", "A4", "C5", "A4", "D5"], 0.52, 0.1, 1.6)
    swell(later(synth, 0.4), ["D3", "A3", "F4"], 0.06)
    for (let i = 0; i < 16; i += 1) {
      const pat = { after: 0.5 + i * 0.27, length: 0.05, loud: 0.05 }
      noise(synth, { filter: "lowpass", from: i % 2 ? 420 : 520, ...pat })
    }
  },
  /** Two eyes open, one after the other. Then it turns over in bed. */
  awake(synth) {
    squeak(synth, { from: 520, to: 690, loud: 0.09, after: 0.77 })
    squeak(synth, { from: 590, to: 780, loud: 0.09, after: 0.95 })
    creak(synth, { from: 90, to: 150, loud: 0.3, after: 1.3, attack: 0.3 })
    thump(later(synth, 2), 55, 0.32, 0.25)
    turnPage(later(synth, 2.1))
  },
}
