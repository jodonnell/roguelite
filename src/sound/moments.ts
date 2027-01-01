import { glow, tinkle } from "./glass"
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
  const panes = ["D5", "F5", "A5", "Bb5", "D6", "F6", "A6"]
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

/** A room is paid for: two low strings lean on each other, and come to rest. */
export const paid = (synth: Synth) => {
  const bow = { type: "triangle", attack: 0.16, hold: 0.2 } as const
  tone(synth, { from: pitchOf("Eb4"), length: 0.5, loud: 0.1, ...bow })
  const rest = { after: 0.42, length: 1.3, loud: 0.12 }
  tone(synth, { from: pitchOf("D4"), ...bow, ...rest })
  tone(synth, { from: pitchOf("G3"), ...bow, ...rest })
  glow(later(synth, 0.42), pitchOf("Bb4"), 0.06, 1.2)
}

/**
 * It was quick as well: the same chord opens upwards, and its highest note stays. It stops
 * on its way, and softer, for who was only a little slow.
 */
export const paidMore = (synth: Synth, isWhole: boolean) => {
  const notes = isWhole ? ["G4", "Bb4", "D5", "G5"] : ["G4", "Bb4"]
  notes.forEach((note, i) => {
    const isLast = i === notes.length - 1
    const shape = { after: 0.12 + i * 0.11, attack: 0.05 }
    const from = pitchOf(note)
    const length = isLast ? 1.9 : 0.8
    tone(synth, { type: "triangle", from, ...shape, length, loud: 0.1 })
    if (isLast) glow(later(synth, shape.after), from * 2, 0.07, 1.8)
  })
}

/** The castle's panes go out, the far ones first, and the hero's own glass last. */
export const nightfall = (synth: Synth) => {
  const panes = ["A5", "F5", "Eb5", "D5", "C5", "A4", "G4", "F4", "Eb4"]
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

/** More gold than ever: a few coins run up a small stair, and the last one rings on. */
export const goldRecord = (synth: Synth) => {
  ;["A5", "D6", "F6", "A6"].forEach((note, i) => {
    const isLast = i === 3
    const shape = { length: isLast ? 1.1 : 0.3, loud: isLast ? 0.15 : 0.1 }
    bell(synth, { pitch: pitchOf(note), after: 0.08 + i * 0.075, ...shape })
  })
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
  // A drum roll while the picture draws back.
  for (let i = 0; i < 10; i += 1) {
    const hit = later(synth, 0.95 + i * 0.075)
    const loud = 0.03 + i * 0.011
    tone(hit, { from: 105, to: 62, length: 0.16, loud })
    noise(hit, { from: 900, length: 0.03, loud: loud * 0.3 })
  }
}

type Bar = Readonly<{ tune: string; chord: readonly string[] }>

/**
 * What rings while light runs through the castle, one bar for each door that it has
 * gone through. It is counted from the last, so it always ends at home however large the
 * castle is, just as the strings begin their way home. Only there the sad chord turns into
 * a glad one.
 */
const HOMEWARD: readonly Bar[] = [
  { tune: "G5", chord: ["G3", "D4", "G4", "B4"] },
  { tune: "F#5", chord: ["D3", "A3", "F#4", "A4"] },
  { tune: "D5", chord: ["D3", "A3", "D4", "A4"] },
  { tune: "Eb5", chord: ["C3", "G3", "Eb4", "G4"] },
  { tune: "C5", chord: ["C3", "G3", "C4", "G4"] },
  { tune: "D5", chord: ["Bb3", "F4", "D4", "F4"] },
  { tune: "Bb4", chord: ["Bb3", "F4", "Bb4", "F4"] },
  { tune: "A4", chord: ["F3", "C4", "F4", "A4"] },
  { tune: "F4", chord: ["F3", "C4", "F4", "A4"] },
  { tune: "G4", chord: ["G3", "D4", "G4", "Bb4"] },
  { tune: "D4", chord: ["G3", "D4", "G4", "Bb4"] },
]

/**
 * Light has come one door further. `left` are the doors still to go, `part` is how
 * much of the way is done, and `lit` is how many rooms were dark until now.
 */
export const lightRuns = (
  synth: Synth,
  { left, part, lit }: Readonly<{ left: number; part: number; lit: number }>,
) => {
  const { tune, chord } = HOMEWARD[Math.min(left, HOMEWARD.length - 1)]
  const pitch = pitchOf(tune) * 2
  const isHome = left === 0
  const long = isHome ? 1.6 : 0.5
  const lower = chord.map(pitchOf)
  glow(synth, pitch, 0.15, long)
  // The further it gets, the more of the panes ring along.
  const ringing = lower.slice(0, 1 + Math.round(part * 3))
  for (const from of ringing) {
    const swell = { attack: 0.03, length: long, loud: 0.05 + 0.03 * part }
    tone(synth, { type: "triangle", from, ...swell })
  }
  // And each room that was dark has a glass of its own.
  for (let i = 0; i < Math.min(4, lit); i += 1) {
    const at = later(synth, 0.04 + i * 0.05)
    glow(at, [pitch, ...lower.map((from) => from * 2)][i % 3], 0.07, 0.6)
    tinkle(at, 1, 0.045)
  }
  if (isHome) tinkle(later(synth, 0.12), 7, 0.045)
}
