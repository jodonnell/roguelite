import { glow, tinkle } from "./glass"
import { bass, drum, horn, lute, musicBox, reed } from "./music/instruments"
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
  const panes = ["D5", "F5", "A5", "B5", "D6", "F6", "A6"]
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
    drum(later(synth, 0.95 + i * 0.075), 0.03 + i * 0.011, 62)
  }
}

type Bar = Readonly<{ tune: string; chord: readonly string[] }>

/**
 * What is played while light runs through the castle, one bar for each door that it
 * has gone through. It is counted from the last, so it always ends at home however
 * large the castle is. Only there the family's sad chord turns into a glad one.
 */
const HOMEWARD: readonly Bar[] = [
  { tune: "D6", chord: ["D3", "A3", "D4", "F#4"] },
  { tune: "C#6", chord: ["A2", "E3", "C#4", "E4"] },
  { tune: "A5", chord: ["A2", "E3", "A3", "E4"] },
  { tune: "B5", chord: ["G2", "D3", "B3", "D4"] },
  { tune: "G5", chord: ["G2", "D3", "G3", "D4"] },
  { tune: "A5", chord: ["F2", "C3", "A3", "C4"] },
  { tune: "F5", chord: ["F2", "C3", "F3", "C4"] },
  { tune: "E5", chord: ["C3", "G3", "C4", "E4"] },
  { tune: "C5", chord: ["C3", "G3", "C4", "E4"] },
  { tune: "D5", chord: ["D3", "A3", "D4", "F4"] },
  { tune: "A4", chord: ["D3", "A3", "D4", "F4"] },
]

const joinsAt = (part: number) => between(part - 0.2, part)
const LUTE = joinsAt(0.2)
const BASS = joinsAt(0.4)
const DRUM = joinsAt(0.55)
const REEDS = joinsAt(0.7)
const HORN = joinsAt(0.85)

/**
 * Light has come one door further. `left` are the doors still to go, `part` is how
 * much of the way is done, and `lit` is how many rooms were dark until now.
 */
export const lightRuns = (
  synth: Synth,
  { left, part, lit }: Readonly<{ left: number; part: number; lit: number }>,
) => {
  const { tune, chord } = HOMEWARD[Math.min(left, HOMEWARD.length - 1)]
  const pitch = pitchOf(tune)
  const isHome = left === 0
  const long = isHome ? 1.6 : 0.5
  const [root, fifth, ...upper] = chord.map(pitchOf)
  musicBox(synth, pitch, long, 0.17)
  // Those who play join in, as they do in a room that gets its color back.
  lute(synth, upper[left % 2], long, 0.13 * LUTE(part))
  lute(synth, fifth, long, 0.1 * LUTE(part))
  if (part > 0.2) bass(synth, root, long, 0.24 * BASS(part))
  if (part > 0.35) drum(synth, 0.34 * DRUM(part))
  if (part > 0.5) {
    for (const from of upper) reed(synth, from, long * 0.6, 0.06 * REEDS(part))
  }
  if (part > 0.65) horn(synth, pitch / 2, long * 0.7, 0.13 * HORN(part))
  // And each room that was dark has a glass of its own.
  for (let i = 0; i < Math.min(4, lit); i += 1) {
    const at = later(synth, 0.04 + i * 0.05)
    glow(at, [pitch, ...upper.map((from) => from * 2)][i % 3], 0.07, 0.6)
    tinkle(at, 1, 0.045)
  }
  if (!isHome) return
  bell(synth, { pitch: pitchOf("D4"), length: 2.4, loud: 0.26 })
  bell(synth, { pitch: pitchOf("A4"), after: 0.02, length: 1.7, loud: 0.14 })
  drum(synth, 0.3, 41)
  tinkle(later(synth, 0.12), 7, 0.045)
}
