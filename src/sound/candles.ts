import { evened } from "./levels"
import {
  beats,
  boing,
  breath,
  chime,
  click,
  creak,
  flick,
  gulp,
  jingle,
  knock,
  mumble,
  pop,
  squeak,
  thump,
} from "./materials"
import { glow } from "./glass"
import { pitchOf, rising } from "./scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * What the candles at the gate do. What gives warning is told apart from all else, and
 * lasts until what it warns of.
 */

const growl = (synth: Synth, from: number, to: number, length: number) => {
  const wobble = { rate: 11, depth: from / 5 }
  const shape = { attack: length * 0.4, length: length * 0.5, loud: 0.42 }
  tone(synth, { type: "triangle", from, to, wobble, ...shape })
  gulp(synth, {
    from: from * 2,
    to: from * 1.3,
    after: length * 0.6,
    loud: 0.2,
  })
}

const SOUNDS: Readonly<Record<string, (synth: Synth) => void>> = {
  "treasurersCandle comes"(synth) {
    // A little fanfare for himself, through his nose. He is leaking.
    ;["A4", "A4", "D5", "F5"].forEach((note, i) => {
      const from = pitchOf(note) / 2
      const shape = { after: i * 0.12, attack: 0.012, length: 0.09, loud: 0.2 }
      tone(synth, { type: "sawtooth", from, cutoff: 1300, ...shape })
    })
    squeak(synth, { from: 700, to: 392, after: 0.52, length: 0.3, loud: 0.12 })
  },
  "treasurersCandle snatches"(synth) {
    // A till, for each coin of yours.
    click(synth, { pitch: 520, loud: 0.24, length: 0.05 })
    bell(synth, {
      pitch: vary(1318, 0.01),
      after: 0.04,
      length: 0.3,
      loud: 0.15,
    })
  },
  "treasurersCandle leaves"(synth) {
    mumble(synth, { pitch: 294, syllables: 3, loud: 0.14, bends: 1.2 })
    squeak(synth, {
      from: 330,
      to: 880,
      after: 0.3,
      attack: 0.1,
      length: 0.4,
      loud: 0.17,
    })
    jingle(later(synth, 0.3), 5, 0.08)
  },
  "soreLoser sore"(synth) {
    // A kettle that comes to the boil.
    const boil = { attack: 0.42, length: 0.2, loud: 0.3 }
    noise(synth, { from: 480, to: 1500, q: 2, ...boil })
    tone(synth, {
      from: 440,
      to: 1046,
      wobble: { rate: 15, depth: 24 },
      ...boil,
      loud: 0.13,
    })
    for (const after of beats(7, 0.5, 1.6)) {
      bar(synth, { pitch: vary(660, 0.05), after, length: 0.04, loud: 0.17 })
    }
  },
  "stubbornStub rises"(synth) {
    // It gets up again: a fall, backwards, with a yawn in it.
    breath(synth, {
      from: 420,
      to: 1900,
      attack: 0.26,
      length: 0.05,
      loud: 0.34,
    })
    const yawn = { attack: 0.24, length: 0.12, loud: 0.26 }
    tone(synth, { type: "triangle", from: 147, to: 392, ...yawn })
    chime(later(synth, 0.3), pitchOf("A4"), 0.14, 0.4)
  },
  /** What you swung comes back: a breath through the nose, and an arm goes up. */
  "backtalker warns"(synth) {
    const nose = { attack: 0.34, length: 0.12, q: 5 }
    noise(synth, { from: 560, to: 1250, loud: 0.62, ...nose })
    const arm = { type: "sawtooth", cutoff: 900, loud: 0.13 } as const
    const wobble = { rate: 19, depth: 24 }
    tone(synth, { from: 247, to: 494, wobble, ...arm, ...nose })
  },
  "backtalker struck"(synth) {
    noise(synth, { from: 1700, to: 620, q: 2.6, length: 0.17, loud: 0.42 })
    mumble(synth, { pitch: 392, syllables: 1, loud: 0.17, after: 0.03 })
  },
  "lodger leaves"(synth) {
    // It pays what it owes, and the door falls shut behind it.
    jingle(synth, 5, 0.11)
    ;["D4", "F4", "A4", "D5"].forEach((note, i) => {
      chime(later(synth, 0.1 + i * 0.08), pitchOf(note), 0.15, 0.8)
    })
    knock(synth, { pitch: 165, loud: 0.34, after: 0.5 })
  },
  "secondHelping comes"(synth) {
    // A spoon against a bowl: dinner is served, though not to you.
    for (const after of [0, 0.13, 0.26]) {
      bell(synth, { pitch: pitchOf("E5"), after, length: 0.4, loud: 0.2 })
    }
  },
  "secondHelping breaks"(synth) {
    // The lid is still going round and round on the floor.
    for (const after of beats(8, 0.6, 0.6)) {
      bell(synth, { pitch: 988, after, length: 0.09, loud: 0.12 })
    }
  },
  "secondHelping served"(synth) {
    // It is slurped up to the last drop, and somebody feels much better.
    for (const after of [0, 0.16, 0.3]) {
      gulp(synth, { from: 220, to: 330, after, loud: 0.34 })
    }
    ;["D4", "F4", "A4"].forEach((note, i) => {
      chime(later(synth, 0.42 + i * 0.08), pitchOf(note), 0.16, 0.7)
    })
  },
  "shortWick opens"(synth) {
    // The dark draws in its breath, from all sides, and higher until it shuts.
    breath(synth, { from: 210, to: 1250, attack: 1, length: 0.12, loud: 0.5 })
    const wobble = { rate: 8, depth: 9 }
    const drone = { attack: 1, length: 0.1, loud: 0.26, wobble }
    tone(synth, { type: "triangle", from: 98, to: 233, ...drone })
    for (const after of beats(5, 0.95, 0.7)) {
      click(synth, { pitch: 900, after, length: 0.03, loud: 0.12 })
    }
  },
  "shortWick snaps"(synth) {
    knock(synth, { pitch: 196, loud: 0.6, length: 0.08 })
    breath(synth, { from: 900, to: 160, length: 0.35, loud: 0.34 })
  },
  "shortWick flares"(synth) {
    // A match, and it catches.
    noise(synth, { from: 900, to: 2100, attack: 0.03, length: 0.16, loud: 0.3 })
    glow(later(synth, 0.05), pitchOf("A5"), 0.24, 0.5)
  },
  "turnkey thrown"(synth) {
    // Catch! It whirls as it goes, and jingles.
    for (const after of [0, 0.09, 0.18, 0.27, 0.36]) {
      bell(synth, { pitch: vary(1568, 0.02), after, length: 0.1, loud: 0.13 })
    }
    breath(synth, { from: 700, to: 1500, attack: 0.2, length: 0.3, loud: 0.2 })
  },
  "turnkey caught"(synth) {
    click(synth, { pitch: 700, loud: 0.2, length: 0.04 })
    jingle(later(synth, 0.03), 2, 0.1)
  },
  "turnkey found"(synth) {
    jingle(synth, 4, 0.12)
    ;["A4", "D5"].forEach((note, i) => {
      chime(later(synth, 0.08 + i * 0.1), pitchOf(note), 0.18, 0.7)
    })
  },
  "turnkey unlocks"(synth) {
    // Far away, two locks fall to the floor, one after the other.
    ;["D4", "A4", "D5", "F5"].forEach((note, i) => {
      chime(later(synth, i * 0.09), pitchOf(note), 0.18, 0.9)
    })
    for (const after of [0.5, 0.66]) {
      knock(synth, { pitch: 196, loud: 0.34, after })
      bell(synth, { pitch: 740, after, length: 0.3, loud: 0.1 })
    }
  },
  "turnkey rattles"(synth) {
    // They hold.
    for (const after of [0, 0.1, 0.19, 0.32]) {
      knock(synth, { pitch: vary(247, 0.06), loud: 0.32, after, length: 0.05 })
      bell(synth, { pitch: vary(620, 0.05), after, length: 0.08, loud: 0.13 })
    }
  },
  "hungryRoom comes": (synth) => growl(synth, 62, 84, 1.1),
  "hungryRoom opens"(synth) {
    // A stomach, and a jaw that is opened further and further.
    growl(synth, 82, 124, 0.6)
    creak(synth, { from: 130, to: 330, attack: 0.72, length: 0.16, loud: 0.62 })
  },
  "hungryRoom snaps"(synth) {
    knock(synth, { pitch: 290, loud: 0.62, length: 0.06 })
    thump(synth, 72, 0.5, 0.14, 0.5)
  },
  "hungryRoom full"(synth) {
    // One large burp, very content.
    const wobble = { rate: 27, depth: 24 }
    const burp = { attack: 0.03, hold: 0.12, length: 0.3, loud: 0.34 }
    tone(synth, {
      type: "sawtooth",
      from: 118,
      to: 82,
      cutoff: 620,
      wobble,
      ...burp,
    })
    pop(synth, { pitch: 220, loud: 0.2, after: 0.5 })
  },
  "lastWord falls": (synth) =>
    bell(synth, { pitch: pitchOf("D3"), length: 2.2, loud: 0.42, bent: 0.03 }),
  "lastWord rises"(synth) {
    // Somebody clears a throat. It isn't over.
    for (const after of [0, 0.2]) {
      mumble(synth, {
        pitch: 110,
        syllables: 1,
        loud: 0.34,
        after,
        cutoff: 800,
      })
      noise(synth, { from: 620, after, attack: 0.02, length: 0.1, loud: 0.3 })
    }
    ;["D3", "A3", "D4", "F4"].forEach((note, i) => {
      const at = { after: 0.5 + i * 0.05, length: 1.2, loud: 0.24 }
      bell(synth, { pitch: pitchOf(note), bent: 0.02, ...at })
    })
  },
}

/** What a candle does, by its name and its word for it. Some of it is silent. */
export const playCandle = (synth: Synth, candle: string, what: string) => {
  const told = `${candle} ${what}`
  SOUNDS[told]?.(evened(synth, told))
}

/** Each candle at the gate sings a step higher than the last. */
export const playCandleLit = (
  synth: Synth,
  { count, isOut }: Readonly<{ count: number; isOut: boolean }>,
) => {
  if (isOut) {
    // Two wet fingers, and a thread of smoke.
    noise(synth, {
      from: 1300,
      to: 700,
      attack: 0.002,
      length: 0.1,
      loud: 0.36,
    })
    breath(synth, { from: 900, to: 420, after: 0.08, length: 0.3, loud: 0.1 })
    return
  }
  // A match: a scratch, and then it is there.
  noise(synth, { from: 1300, to: 2300, attack: 0.05, length: 0.05, loud: 0.26 })
  noise(synth, {
    from: 1100,
    to: 420,
    after: 0.09,
    attack: 0.03,
    length: 0.2,
    loud: 0.3,
  })
  const pitch = rising(count) / 2
  const at = later(synth, 0.14)
  glow(at, pitch, 0.2, 0.5)
  bell(at, { pitch, length: 0.9, loud: 0.16, bent: 0.006 })
}

/** Something for the chronicle: a nib scratches, and a small bell is rung for it. */
export const playDeed = (synth: Synth) => {
  for (const [i, after] of [0, 0.08, 0.14, 0.25].entries()) {
    flick(synth, { pitch: 1300 + (i % 2) * 500, loud: 0.3, after })
  }
  boing(synth, { from: 392, to: 392, after: 0.25, length: 0.05, loud: 0.05 })
  for (const [i, note] of ["A5", "D6"].entries()) {
    const at = { after: 0.32 + i * 0.1, length: 0.8, loud: 0.17 }
    bell(synth, { pitch: pitchOf(note), bent: 0.004, ...at })
  }
}
