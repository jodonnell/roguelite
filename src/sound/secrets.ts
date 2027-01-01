import { glow, tinkle } from "./glass"
import { chime, chimes, click, gulp, knock, mumble, thump } from "./materials"
import { pitchOf } from "./scale"
import { bell, later, noise, type Synth, tone } from "./synth"

/** A pane is pushed into its lead, and light comes through it. */
const pane = (synth: Synth, notes: readonly string[]) => {
  click(synth, { pitch: 520, loud: 0.42, length: 0.05 })
  tinkle(synth, 2, 0.06)
  notes.forEach((note, i) => {
    const at = later(synth, 0.1 + i * 0.12)
    chime(at, pitchOf(note), 0.16, 0.9)
    glow(at, pitchOf(note) / 2, 0.17, 1)
  })
}

/** The five of the guild, each with a step and a laugh of its own. */
const RINGERS = [262, 392, 196, 330, 440]

/**
 * What was hidden is found. All secrets begin with the same four notes, which hold
 * their breath before the last: whoever has heard them once knows them for good.
 */
const SOUNDS: Readonly<Record<string, (synth: Synth, pane: number) => void>> = {
  opens(synth) {
    for (const [after, note, length] of [
      [0, "D4", 0.5],
      [0.12, "A4", 0.5],
      [0.24, "C5", 0.6],
      [0.52, "F5", 1.5],
    ] as const) {
      const at = later(synth, after)
      chime(at, pitchOf(note), 0.23, length)
      glow(at, pitchOf(note), 0.13, length)
    }
    for (const note of ["D3", "A3"]) {
      const swell = { attack: 0.5, hold: 0.1, length: 1, loud: 0.13 }
      tone(synth, { type: "triangle", from: pitchOf(note), ...swell })
    }
    tinkle(later(synth, 0.56), 5, 0.04)
  },
  pane: (synth, which) =>
    pane(synth, which === 0 ? ["D5", "A5"] : ["A5", "D6"]),
  /** It is there already: a friendly tap on the glass. */
  again(synth) {
    knock(synth, { pitch: 440, loud: 0.26, length: 0.05 })
    chime(later(synth, 0.09), pitchOf("A4"), 0.17, 0.5)
  },
  /** All of the notes that it had one by one. */
  whole(synth) {
    chimes(
      synth,
      ["D4", "F4", "A4", "C5", "D5", "F5", "A5", "D6"],
      0.09,
      0.13,
      2,
    )
    for (const note of ["D3", "A3", "F4", "A4", "D5"]) {
      const swell = { after: 0.6, attack: 0.5, hold: 0.7, length: 1.6 }
      tone(synth, {
        type: "triangle",
        from: pitchOf(note),
        loud: 0.09,
        ...swell,
      })
    }
    bell(later(synth, 0.72), { pitch: pitchOf("D4"), length: 2.6, loud: 0.17 })
    tinkle(later(synth, 0.8), 9, 0.05)
  },
  /** Steps from far away, and somebody laughs. */
  ringers(synth) {
    RINGERS.forEach((pitch, i) => {
      const after = i * 0.17
      for (const foot of [0, 0.075]) {
        thump(
          later(synth, after + foot),
          95 + i * 9,
          0.22 + i * 0.03,
          0.08,
          0.2,
        )
      }
      const laugh = { syllables: 3, apart: 0.08, bends: 1.14, loud: 0.17 }
      mumble(synth, { pitch, after: after + 0.05, ...laugh })
    })
  },
  /** All of them at once. */
  strikes(synth) {
    thump(synth, 46, 0.76, 0.42, 0.6)
    noise(synth, {
      from: 620,
      to: 1700,
      attack: 0.05,
      length: 0.24,
      loud: 0.42,
    })
    for (const [i, note] of ["D4", "F4", "A4", "D5", "A5"].entries()) {
      const at = { after: 0.03 + i * 0.025, length: 1.2, loud: 0.12 }
      bell(synth, { pitch: pitchOf(note), ...at })
    }
    tinkle(later(synth, 0.1), 7, 0.08)
  },
}

export const playSecret = (synth: Synth, what: string, which: number) =>
  SOUNDS[what]?.(synth, which)

/** A small one begins as all of them do, and is over sooner. */
const SMALL: Readonly<Record<string, (synth: Synth) => void>> = {
  opens(synth) {
    for (const [i, note] of ["D4", "A4", "D5"].entries()) {
      const at = later(synth, 0.3 + i * 0.12)
      chime(at, pitchOf(note), 0.2, 0.5)
      glow(at, pitchOf(note), 0.1, 0.5)
    }
  },
  /** A line of the recipe is written down. */
  line(synth) {
    noise(later(synth, 0.8), {
      from: 2400,
      to: 3100,
      q: 4,
      attack: 0.05,
      length: 0.2,
      loud: 0.12,
    })
    chime(later(synth, 1), pitchOf("F5"), 0.14, 0.7)
  },
  whole: (synth) => playSecret(later(synth, 1.2), "whole", 0),
  spoon(synth) {
    gulp(later(synth, 0.7), { from: 330, to: 494, loud: 0.26 })
    chime(later(synth, 0.8), pitchOf("A4"), 0.12, 0.4)
  },
}

export const playOddment = (synth: Synth, what: string) => SMALL[what]?.(synth)
