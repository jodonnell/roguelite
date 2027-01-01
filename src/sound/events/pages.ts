import { pieceMade } from "../gear"
import { pageSounds, turnPage } from "../pages/turns"
import { glow } from "../glass"
import { chime, chimes, thump } from "../materials"
import { belfrySounds } from "../pages/belfry"
import { flyLight, landLight } from "../pages/light"
import { purchase } from "../pages/purchase"
import { pitchOf } from "../scale"
import { later, noise, tone } from "../synth"
import type { Sounds } from "./sounds"

/** The pages between runs. */
export const soundsOfPages: Sounds = {
  ...pageSounds,
  begun(synth) {
    // The first sound of the game: the sun is up, and a heavy book is opened.
    ;["D4", "A4", "D5", "F5", "A5"].forEach((note, i) => {
      const at = later(synth, i * 0.09)
      glow(at, pitchOf(note), 0.12, 1)
      chime(at, pitchOf(note), 0.11, 0.9)
    })
    turnPage(later(synth, 0.1))
  },
  chose(synth, { ringer }) {
    if (ringer === null) {
      tone(synth, { type: "triangle", from: 440, length: 0.05, loud: 0.2 })
      noise(synth, { from: 1700, length: 0.03, loud: 0.07 })
      return
    }
    // Light runs through a window, and each of the three has its own pitch.
    const notes = [
      ["D4", "A4"],
      ["F4", "C5"],
      ["A4", "E5"],
    ][ringer % 3]
    notes.forEach((note, i) => {
      const at = later(synth, i * 0.07)
      chime(at, pitchOf(note), 0.13, 0.4)
      glow(at, pitchOf(note) * 2, 0.07, 0.45)
    })
  },
  turnedPage: (synth) => turnPage(synth),
  bought: (synth, { level, isFull }) => purchase(synth, level, isFull),
  pieceMade: (synth, { tier }) => pieceMade(synth, tier),
  tooDear(synth) {
    // Two knocks on a pane that stays dark, and nothing jingles in the purse.
    ;[196, 165].forEach((from, i) => {
      const knock = { after: i * 0.12, length: 0.08, loud: 0.26 }
      const dull = { type: "square", from, to: from * 0.8 } as const
      tone(synth, { ...dull, cutoff: 650, ...knock })
      noise(synth, { from: 1500, ...knock, length: 0.02, loud: 0.1 })
    })
  },
  lightLeft: (synth) => flyLight(synth),
  lightCame: (synth, { hasWon }) => landLight(synth, hasWon),
  belfry: (synth, { what, lit }) => belfrySounds[what]?.(synth, lit),
  setOut(synth) {
    thump(synth, 60, 0.4, 0.3)
    chimes(synth, ["D4", "A4", "E5"], 0.14, 0.17, 1.2)
    const door = { attack: 0.3, length: 0.4, loud: 0.2 }
    noise(synth, { filter: "lowpass", from: 300, to: 1100, ...door })
    // And the front door falls shut behind whoever came in.
    thump(later(synth, 0.5), 72, 0.34, 0.26)
  },
  paused(synth, { isPaused }) {
    const [from, to] = isPaused ? [587, 392] : [392, 587]
    tone(synth, { type: "triangle", from, length: 0.08, loud: 0.17 })
    const second = { after: 0.07, length: 0.14, loud: 0.17 }
    tone(synth, { type: "triangle", from: to, ...second })
  },
}
