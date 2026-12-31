import { glow, tinkle } from "./glass"
import { bow, felt, lowNote, softDrum } from "./music/instruments"
import { between } from "./music/piece"
import { pitchOf } from "./scale"
import { bell, later, noise, type Synth, tone } from "./synth"

/*
 * The great moments of a run. They are few, so they may take their time, and each is
 * as long as what is seen of it.
 */

/** Light bursts in through the window: more of it if more foes had kept it out. */
export const burstOfLight = (synth: Synth, foes: number) => {
  const chord = ["D4", "A4", "F5", "A5"].map(pitchOf)
  if (foes === 0) {
    // Nobody was here. It only gets light.
    for (const from of chord) glow(synth, from, 0.08, 1.1)
    return
  }
  const great = Math.min(1, foes / 5)
  const burst = { attack: 0.24, length: 0.5 + great * 0.4, q: 0.7 }
  noise(synth, { from: 350, to: 3000, loud: 0.13 + great * 0.1, ...burst })
  const at = later(synth, 0.24)
  tone(at, { from: 88, to: 55, length: 0.45, loud: 0.2 + great * 0.2 })
  // The beams sweep through the room, pane by pane.
  const panes = ["D5", "F5", "A5", "C6", "D6", "F6", "A6"]
  panes.slice(0, 4 + Math.round(great * 3)).forEach((note, i) => {
    const from = pitchOf(note)
    const pane = { after: i * 0.085, length: 1.1 }
    tone(at, { from, loud: 0.1, ...pane })
    tone(at, { from: from * 2.01, loud: 0.025, ...pane, length: 0.5 })
  })
  for (const from of chord) {
    const swell = { attack: 0.1, hold: 0.5, length: 1, loud: 0.06 }
    tone(at, { type: "triangle", from, ...swell })
    glow(at, from * 2, 0.04 + great * 0.03, 1.6)
  }
}

/** The castle's panes go out, the far ones first, and the hero's own glass last. */
export const nightfall = (synth: Synth) => {
  const panes = ["A5", "F5", "E5", "D5", "C5", "A4", "G4", "F4", "E4"]
  panes.forEach((note, i) => {
    const near = i / panes.length
    const after = 0.1 + near * 0.77
    const from = pitchOf(note)
    const out = { after, length: 0.3, loud: 0.08 + near * 0.12 }
    tone(synth, { from, to: from * 0.97, ...out })
    // It is blown out like a candle.
    noise(synth, { from: 900 - i * 60, ...out, attack: 0.02, length: 0.07 })
  })
  const last = later(synth, 0.95)
  bell(last, { pitch: pitchOf("D3"), length: 2.2, loud: 0.34 })
  bell(last, { pitch: pitchOf("D4"), length: 1.1, loud: 0.16 })
  const dark = { attack: 0.2, length: 1.4, loud: 0.12 }
  tone(last, { from: pitchOf("A2"), to: pitchOf("D2"), ...dark })
}

/** The boss is about to come down from the ceiling. */
export const bossFalls = (synth: Synth) => {
  const door = { attack: 0.2, length: 0.25, loud: 0.3 }
  noise(synth, { filter: "lowpass", from: 500, to: 160, ...door })
  const fall = { attack: 0.3, length: 0.25, loud: 0.12 }
  tone(synth, { from: 880, to: 250, ...fall })
}

/** Down it comes, and its own bell is struck by the floor. */
export const bossLands = (synth: Synth) => {
  tone(synth, { from: 130, to: 34, length: 0.7, loud: 0.62 })
  const rumble = { filter: "lowpass", length: 0.8, loud: 0.45 } as const
  noise(synth, { from: 600, to: 80, ...rumble })
  bell(synth, { pitch: pitchOf("D3"), length: 3.4, loud: 0.48, bent: 0.018 })
  // The window rattles in its lead.
  for (const after of [0.09, 0.2, 0.34]) tinkle(later(synth, after), 3, 0.05)
}

/** The window over the boss bursts open, and something is about to begin. */
export const windowBursts = (synth: Synth) => {
  const at = later(synth, 0.15)
  burstOfLight(at, 5)
  bell(at, { pitch: pitchOf("D3"), after: 0.25, length: 2.4, loud: 0.26 })
  // Many bows get louder while the picture draws back.
  for (const note of ["A2", "D3", "A3"]) {
    bow(later(at, 0.5), pitchOf(note), 1.1, 0.12)
  }
}

type Bar = Readonly<{ note: string; chord: readonly string[] }>

/**
 * What is played while light runs through the castle, one bar for each door that it has
 * gone through: the round that was heard in all its rooms, over chords that climb. It is
 * counted from the last, so it always ends at home however large the castle is. Only
 * there the sad chord turns into a glad one.
 */
const HOMEWARD: readonly Bar[] = [
  { note: "D6", chord: ["D3", "A3", "D4", "F#4"] },
  { note: "E6", chord: ["A2", "E3", "A3", "C#4"] },
  { note: "A5", chord: ["A2", "E3", "A3", "D4"] },
  { note: "D6", chord: ["G2", "D3", "G3", "Bb3"] },
  { note: "E6", chord: ["C3", "G3", "C4", "E4"] },
  { note: "A5", chord: ["C3", "G3", "C4", "E4"] },
  { note: "D6", chord: ["Bb2", "F3", "Bb3", "D4"] },
  { note: "E6", chord: ["A2", "F3", "C4", "F4"] },
  { note: "A5", chord: ["A2", "F3", "C4", "F4"] },
  { note: "D6", chord: ["D3", "A3", "D4", "F4"] },
  { note: "E6", chord: ["D3", "A3", "D4", "F4"] },
]

const joinsAt = (part: number) => between(part - 0.2, part)
const LOW = joinsAt(0.3)
const BOWS = joinsAt(0.5)
const HIGH = joinsAt(0.8)

/**
 * Light has come one door further. `left` are the doors still to go, `part` is how
 * much of the way is done, and `lit` is how many rooms were dark until now.
 */
export const lightRuns = (
  synth: Synth,
  { left, part, lit }: Readonly<{ left: number; part: number; lit: number }>,
) => {
  const { note, chord } = HOMEWARD[Math.min(left, HOMEWARD.length - 1)]
  const pitch = pitchOf(note)
  const isHome = left === 0
  const long = isHome ? 2.4 : 0.7
  const [root, ...upper] = chord.map(pitchOf)
  felt(synth, pitch / 2, long, 0.2)
  felt(synth, pitch, long, 0.08)
  // They join in one after the other, as they do in a fight.
  lowNote(synth, root, long, 0.26 * LOW(part))
  for (const from of upper) bow(synth, from, long * 0.7, 0.07 * BOWS(part))
  bow(synth, pitch, long * 0.7, 0.05 * HIGH(part))
  // And each room that was dark has a glass of its own.
  for (let i = 0; i < Math.min(4, lit); i += 1) {
    const at = later(synth, 0.04 + i * 0.05)
    glow(at, [pitch, ...upper.map((from) => from * 2)][i % 3], 0.07, 0.6)
    tinkle(at, 1, 0.045)
  }
  if (!isHome) return
  softDrum(synth, 0.4)
  tinkle(later(synth, 0.12), 7, 0.045)
}
