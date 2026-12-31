import { tinkle } from "./glass"
import { pitchOf } from "./scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * What is heard of the odd things that happen. Whoever takes part has a voice of a
 * few syllables, each in its own instrument, so that one looks up when it speaks.
 */

type Voice = Readonly<{
  pitch: number
  /** How many syllables, and how fast they come. */
  says: number
  every: number
  type?: OscillatorType
  /** How much each slides, as a part of its pitch. */
  slide?: number
  loud?: number
}>

const VOICES: Readonly<Record<string, Voice>> = {
  wardrobe: { pitch: 98, says: 4, every: 0.16, type: "triangle", loud: 0.3 },
  armchair: { pitch: 150, says: 5, every: 0.09, type: "triangle" },
  lamp: { pitch: 620, says: 4, every: 0.11 },
  stool: { pitch: 440, says: 4, every: 0.1, slide: 1.3 },
  pillowcase: { pitch: 360, says: 4, every: 0.13, slide: 1.4 },
  vicar: { pitch: 185, says: 5, every: 0.15, type: "triangle" },
  salt: { pitch: 720, says: 3, every: 0.11 },
  pepper: { pitch: 560, says: 3, every: 0.1, slide: 0.7 },
  glove: { pitch: 300, says: 5, every: 0.1, slide: 0.85 },
  rightGlove: { pitch: 240, says: 4, every: 0.14, slide: 0.9 },
  hatstand: { pitch: 330, says: 7, every: 0.065 },
  pig: { pitch: 210, says: 4, every: 0.13, type: "triangle", slide: 1.25 },
  easel: { pitch: 480, says: 6, every: 0.08, slide: 1.2 },
  gavel: { pitch: 260, says: 6, every: 0.075, type: "triangle" },
  vase: { pitch: 660, says: 4, every: 0.14, slide: 0.88 },
  sevenYears: { pitch: 880, says: 3, every: 0.17, slide: 0.92, loud: 0.14 },
  foe: { pitch: 400, says: 5, every: 0.08, slide: 1.25 },
  bear: { pitch: 165, says: 3, every: 0.21, slide: 0.94, loud: 0.26 },
  duck: { pitch: 520, says: 1, every: 0.1, type: "sawtooth", slide: 0.75, loud: 0.08 },
  dancer: { pitch: 780, says: 3, every: 0.2, slide: 0.96, loud: 0.14 },
} // prettier-ignore

/** Its melody rises and falls a little, as in talking. */
const LILT = [1, 1.12, 0.94, 1.2, 1.04, 0.9, 1.08]

const speak = (synth: Synth, voice: Voice) => {
  const { pitch, says, every, type = "sine", slide = 1, loud = 0.2 } = voice
  for (let i = 0; i < says; i += 1) {
    const from = vary(pitch * LILT[i % LILT.length], 0.03)
    const after = i * every
    const shape = { after, attack: 0.012, length: every * 0.8, loud }
    tone(synth, { type, from, to: from * slide, cutoff: 2400, ...shape })
  }
}

/** A song for the seventh birthday, and a waltz for one more turn. Both are ours. */
const SONG = [
  "D5", "D5", "F5", "E5", "D5", "A4",
  "D5", "D5", "G5", "F5", "E5", "D5",
] // prettier-ignore
const WALTZ = [
  "A5", "D6", "C6", "A5", "F5", "G5", "A5", "D5", "E5", "F5", "E5", "C5",
  "D5", "F5", "A5", "G5", "E5", "F5", "D5", "A4", "C5", "D5", "D5", "D5",
] // prettier-ignore

const noteOf = (notes: readonly string[], number: string) =>
  pitchOf(notes[Number(number) % notes.length])

const knock = (synth: Synth, from: number, loud = 0.3) => {
  tone(synth, { type: "triangle", from, to: from * 0.55, length: 0.1, loud })
  noise(synth, { from: from * 6, q: 0.8, length: 0.03, loud: loud * 0.5 })
}
const smash = (synth: Synth) => {
  noise(synth, { from: 3200, to: 900, q: 0.6, length: 0.22, loud: 0.3 })
  tinkle(synth, 6, 0.09)
}
const coins = (synth: Synth) => {
  for (const [i, note] of ["A5", "D6", "F6"].entries()) {
    bar(later(synth, i * 0.05), {
      pitch: pitchOf(note),
      length: 0.3,
      loud: 0.14,
    })
  }
}
const chord = (synth: Synth, notes: readonly string[], every = 0.1) =>
  notes.forEach((note, i) =>
    bell(later(synth, i * every), {
      pitch: pitchOf(note),
      length: 1.1,
      loud: 0.16,
    }),
  )

const WHATS: Readonly<Record<string, (synth: Synth) => void>> = {
  // Somebody comes round the corner: two soft steps up, and one down again.
  comes: (synth) => chord(synth, ["D5", "G5", "F5"], 0.13),
  windup: (synth) =>
    tone(synth, { from: 170, to: 420, attack: 0.5, length: 0.4, loud: 0.2 }),
  boo: (synth) =>
    tone(synth, {
      from: 420,
      to: 210,
      length: 0.5,
      loud: 0.28,
      wobble: { rate: 9, depth: 18 },
    }),
  shrieks: (synth) => tone(synth, { from: 700, to: 1500, length: 0.4, loud: 0.2 }),
  silence: (synth) => bell(synth, { pitch: pitchOf("D4"), length: 2, loud: 0.2 }),
  objection: (synth) => {
    noise(synth, { from: 900, to: 2400, attack: 0.15, length: 0.3, loud: 0.16 })
    chord(synth, ["A4", "C5", "F5"], 0.05)
  },
  wed: (synth) => chord(synth, ["D5", "F5", "A5", "D6"], 0.12),
  cloth: (synth) =>
    noise(synth, { from: 1500, to: 600, attack: 0.1, length: 0.3, loud: 0.1 }),
  landed: (synth) => knock(synth, 240, 0.34),
  charges: (synth) => {
    // A pin is drawn, and small boots begin to run.
    tone(synth, { from: 1700, to: 2600, length: 0.25, loud: 0.12 })
    for (let i = 0; i < 6; i += 1) knock(later(synth, 0.1 + i * 0.09), 190, 0.16)
  },
  parried: (synth) => {
    bar(synth, { pitch: 1300, length: 0.6, loud: 0.3 })
    knock(synth, 260)
  },
  touched: (synth) => tone(synth, { from: 900, to: 500, length: 0.2, loud: 0.2 }),
  "put down": (synth) => knock(synth, 160),
  clanks: (synth) => bar(synth, { pitch: 340, length: 0.5, loud: 0.3 }),
  burst: smash,
  smashed: smash,
  cake: (synth) =>
    noise(synth, { filter: "lowpass", from: 700, to: 200, length: 0.2, loud: 0.4 }),
  felled: (synth) => knock(synth, 120),
  chipped: (synth) => tinkle(synth, 4, 0.06),
  spills: coins,
  lent: coins,
  paid: coins,
  pose: (synth) => bar(synth, { pitch: pitchOf("A5"), length: 0.4, loud: 0.16 }),
  right: (synth) => chord(synth, ["F5", "A5"], 0.07),
  wrong: (synth) => chord(synth, ["E5", "D5"], 0.09),
  bid: (synth) => bar(synth, { pitch: pitchOf("D5"), length: 0.3, loud: 0.18 }),
  gavel: (synth) => {
    knock(synth, 210, 0.42)
    knock(later(synth, 0.16), 200, 0.3)
  },
  sold: (synth) => chord(synth, ["D5", "A5", "D6"], 0.08),
  surrenders: (synth) =>
    noise(synth, { from: 1300, to: 2100, attack: 0.05, length: 0.16, loud: 0.14 }),
  blown: (synth) =>
    noise(synth, { from: 1800, to: 500, attack: 0.06, length: 0.45, loud: 0.18 }),
  key: (synth) => {
    for (let i = 0; i < 5; i += 1) {
      knock(later(synth, i * 0.07 + i * i * 0.016), 900 - i * 60, 0.1)
    }
  },
} // prettier-ignore

export const soundOfHappening = (synth: Synth, what: string) => {
  const [first, second] = what.split(" ")
  if (second === "speaks" && VOICES[first]) speak(synth, VOICES[first])
  else if (first === "note") {
    // The bear hums, and the duck comes in an octave above it.
    const pitch = noteOf(SONG, second)
    tone(synth, { type: "triangle", from: pitch / 2, attack: 0.04, length: 0.42, loud: 0.2 })
    tone(synth, { from: pitch, attack: 0.03, length: 0.3, loud: 0.07 })
  } else if (first === "tune") {
    // Each note comes a little later than the one before it, as the spring runs down.
    const late = Number(second) * 0.003
    const pitch = noteOf(WALTZ, second)
    bar(later(synth, late), { pitch, length: 0.9, loud: 0.17 })
  } else WHATS[what]?.(synth)
} // prettier-ignore

const GIFTS: Readonly<Record<string, (synth: Synth) => void>> = {
  comes: (synth) => chord(synth, ["D5", "F5", "A5", "C6"], 0.09),
  // Earthenware creaks on its string overhead: this is a warning.
  windup: (synth) => {
    for (let i = 0; i < 5; i += 1) {
      const from = vary(880 + i * 90, 0.03)
      const shape = { after: i * 0.16, length: 0.1, loud: 0.12 + i * 0.03 }
      tone(synth, { type: "triangle", from, to: from * 0.8, ...shape })
    }
  },
  breaks: (synth) => {
    knock(synth, 170, 0.4)
    smash(synth)
  },
  pays: coins,
  takes: (synth) => {
    coins(synth)
    speak(later(synth, 0.2), { ...VOICES.pig, says: 1 })
  },
  "is even": (synth) => chord(synth, ["A4", "D5", "F5"], 0.08),
  "is there": (synth) => speak(synth, VOICES.foe),
  opens: (synth) => chord(synth, ["F4", "A4", "C5", "F5"], 0.12),
  rattles: (synth) => {
    for (const at of [0, 0.06, 0.14]) knock(later(synth, at), vary(420, 0.1), 0.1)
  },
  boo: (synth) => WHATS.boo(synth),
  "comes true": (synth) => {
    for (const [i, note] of SONG.slice(0, 6).entries()) {
      bell(later(synth, i * 0.16), { pitch: pitchOf(note), length: 1.4, loud: 0.17 })
    }
  },
} // prettier-ignore

export const soundOfGift = (synth: Synth, what: string) => GIFTS[what]?.(synth)
