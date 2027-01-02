import type { FolkName } from "@/src/sim/folk"
import { tinkle } from "./glass"
import {
  beats,
  chime,
  chimes,
  click,
  creak,
  flap,
  flick,
  gulp,
  jingle,
  knock,
  pop,
  thump,
} from "./materials"
import { pitchOf } from "./scale"
import { bar, later, noise, type Synth, tone, vary } from "./synth"

/*
 * The guests of the castle. None says a word that can be understood, but each has a
 * voice, and it is heard in it whether they ask, grumble or are glad.
 */

type Mood = "calm" | "asks" | "cross" | "glad"
type Voice = (synth: Synth, mood: Mood) => void

/** How many syllables, how high, and where each goes. */
const MOODS: Readonly<Record<Mood, readonly [number, number, number]>> = {
  calm: [3, 1, 0.9],
  asks: [3, 1.1, 1.25],
  cross: [2, 0.86, 0.7],
  glad: [4, 1.18, 1.12],
}

const VOICES: Readonly<Record<FolkName, Voice>> = {
  /** He sniffs, and clicks dryly. */
  bristow(synth, mood) {
    const [count, high] = MOODS[mood]
    for (const after of [0, 0.075]) {
      const sniff = { attack: 0.03, length: 0.025, loud: 0.42, q: 2 }
      noise(synth, { from: 900 * high, to: 1500 * high, after, ...sniff })
    }
    for (let i = 0; i < count; i += 1) {
      const pitch = vary(620 * high, 0.12)
      click(synth, { pitch, loud: 0.22, after: 0.17 + i * 0.07 })
    }
  },
  /** A quick, wet warble that goes up at the end. */
  eft(synth, mood) {
    const [count, high] = MOODS[mood]
    const wobble = { rate: 23, depth: 60 }
    for (let i = 0; i < count; i += 1) {
      const from = vary(392 * high, 0.1)
      const to = from * (i === count - 1 && mood !== "cross" ? 1.7 : 0.9)
      const shape = { after: i * 0.08, attack: 0.012, length: 0.07, loud: 0.26 }
      tone(synth, { from, to, wobble, ...shape })
      gulp(synth, { from: from / 2, to: from, after: i * 0.08, loud: 0.13 })
    }
  },
  /** Hinges, high for a question. */
  ajar(synth, mood) {
    const [, high, bends] = MOODS[mood]
    const from = vary(196 * high, 0.06)
    creak(synth, {
      from,
      to: from * bends,
      attack: 0.09,
      length: 0.09,
      loud: 0.5,
    })
    if (mood === "cross") return
    const last = from * 1.15
    creak(synth, {
      from: last,
      to: last * bends ** 2,
      after: 0.18,
      attack: 0.05,
      length: 0.08,
      loud: 0.42,
    })
  },
  /** A low hum, as through varnish. */
  husband(synth, mood) {
    const [count, high, bends] = MOODS[mood]
    const varnish = { attack: 0.05, length: 0.13, loud: 0.42, cutoff: 420 }
    for (let i = 0; i < count; i += 1) {
      const from = vary(123 * high, 0.09)
      const hum = { after: i * 0.15, ...varnish }
      tone(synth, { type: "sawtooth", from, to: from * bends, ...hum })
      tone(synth, { from: from * 2, to: from * 2 * bends, ...hum, loud: 0.13 })
    }
  },
  /** Plucked thread, and scissors. */
  selvage(synth, mood) {
    const [count, high, bends] = MOODS[mood]
    for (let i = 0; i < count; i += 1) {
      const from = [294, 440, 349, 523][i] * high
      const pluck = {
        after: i * 0.075,
        attack: 0.002,
        length: 0.13,
        loud: 0.26,
      }
      tone(synth, { type: "triangle", from, to: from * bends ** 0.3, ...pluck })
    }
    snip(later(synth, count * 0.075 + 0.05))
  },
  /** A small brass that aims for a note, and misses it by a little. */
  nearly(synth, mood) {
    const [count, high] = MOODS[mood]
    const horn = {
      type: "sawtooth",
      cutoff: 1300,
      attack: 0.02,
      loud: 0.2,
    } as const
    for (let i = 0; i < count - 1; i += 1) {
      const from = 330 * high
      tone(synth, { ...horn, from, after: i * 0.09, length: 0.05 })
    }
    const after = (count - 1) * 0.09
    const aim = 494 * high * (mood === "cross" ? 0.75 : 1)
    tone(synth, { ...horn, from: aim, to: aim * 0.93, after, length: 0.17 })
  },
}

const snip = (synth: Synth) => {
  for (const [after, from] of [
    [0, 1300],
    [0.05, 1700],
  ] as const) {
    noise(synth, {
      from,
      after,
      attack: 0.002,
      length: 0.03,
      loud: 0.34,
      q: 2.4,
    })
  }
}

/** Gold changes hands. */
const deal = (synth: Synth) => {
  // Three coins are counted onto the counter, and a drawer rings shut over them.
  for (const [i, note] of (["D6", "Bb5", "G5"] as const).entries()) {
    const coin = { type: "triangle", after: i * 0.085 } as const
    const from = vary(pitchOf(note), 0.004)
    tone(synth, { ...coin, from, length: 0.13, loud: 0.2 })
    tone(synth, { ...coin, from: from * 1.5, length: 0.07, loud: 0.08 })
    thump(later(synth, i * 0.085), 210, 0.1, 0.04, 0.3)
  }
  const drawer = later(synth, 0.3)
  thump(drawer, 105, 0.34, 0.1, 0.25)
  bar(drawer, { pitch: pitchOf("D5"), after: 0.02, length: 0.5, loud: 0.2 })
  bar(drawer, { pitch: pitchOf("G5"), after: 0.02, length: 0.6, loud: 0.13 })
}
/** A small fanfare. */
const won = (synth: Synth) => {
  chimes(synth, ["A4", "D5", "F5", "A5"], 0.09, 0.18, 0.5)
  jingle(later(synth, 0.36), 5, 0.1)
}
/** A sad trombone, of glass. */
const lost = (synth: Synth) => {
  for (const [i, from] of [294, 277, 262].entries()) {
    const slide = { after: i * 0.21, attack: 0.03, length: 0.16, loud: 0.3 }
    tone(synth, { type: "triangle", from, to: from * 0.94, ...slide })
  }
  const last = { after: 0.63, attack: 0.03, length: 0.5, loud: 0.3 }
  const wobble = { rate: 6, depth: 9 }
  tone(synth, { type: "triangle", from: 247, to: 220, wobble, ...last })
  tinkle(later(synth, 0.95), 2, 0.05)
}

/** What all of them do, each in its own voice. */
const ALL: Readonly<Record<string, (synth: Synth, voice: Voice) => void>> = {
  speaks: (synth, voice) => voice(synth, "calm"),
  poked(synth, voice) {
    thump(synth, 175, 0.24, 0.06, 0.2)
    voice(later(synth, 0.05), "cross")
  },
  asked: (synth, voice) => voice(synth, "asks"),
  chooses(synth) {
    knock(synth, { pitch: 440, loud: 0.42, length: 0.04 })
  },
  refuses(synth, voice) {
    voice(synth, "cross")
    thump(later(synth, 0.17), 110, 0.24, 0.1, 0.2)
  },
  deal(synth, voice) {
    deal(synth)
    voice(later(synth, 0.55), "glad")
  },
  bought: (synth) => deal(synth),
  won(synth, voice) {
    won(synth)
    voice(later(synth, 0.5), "glad")
  },
  lost: (synth) => lost(synth),
  /** This ends a tale: one chord for all of them, and then their voice. */
  keepsake(synth, voice) {
    chimes(synth, ["D4", "A4", "D5", "F5", "A5", "D6"], 0.11, 0.14, 1.4)
    voice(later(synth, 0.8), "glad")
  },
  warms(synth) {
    chime(synth, pitchOf("A4"), 0.13, 0.6)
    noise(synth, { from: 420, to: 620, attack: 0.1, length: 0.2, loud: 0.13 })
  },
}

/** What only one of them does. */
const OWN: Readonly<Record<string, (synth: Synth, voice: Voice) => void>> = {
  "bristow shuts"(synth) {
    // He rolls up, as a cork goes in and not out.
    beats(6, 0.24, 1.5).forEach((after, i) =>
      flick(synth, { pitch: 700 + i * 90, loud: 0.3, after }),
    )
    pop(synth, { pitch: 262, loud: 0.42, after: 0.26 })
  },
  "eft bet"(synth, voice) {
    jingle(synth, 2, 0.13)
    voice(later(synth, 0.1), "glad")
  },
  "ajar slams"(synth) {
    creak(synth, { from: 220, to: 330, attack: 0.08, length: 0.03, loud: 0.42 })
    knock(synth, { pitch: 147, loud: 0.76, after: 0.13, length: 0.16 })
    noise(synth, {
      filter: "lowpass",
      from: 700,
      after: 0.13,
      length: 0.14,
      loud: 0.42,
    })
  },
  "ajar follows"(synth, voice) {
    voice(synth, "glad")
    for (const after of [0.3, 0.42, 0.55]) {
      knock(synth, { pitch: 175, loud: 0.3, after })
    }
  },
  /** Long, deep and happy, and a latch that falls. */
  "ajar home"(synth) {
    creak(synth, { from: 110, to: 220, attack: 0.36, length: 0.3, loud: 0.62 })
    click(synth, { pitch: 330, loud: 0.5, after: 0.66, length: 0.06 })
    knock(synth, { pitch: 165, loud: 0.5, after: 0.67 })
    chimes(later(synth, 0.74), ["D4", "F4", "A4"], 0.1, 0.17, 1)
  },
  "nearly fooled"(synth, voice) {
    flap(synth, { pitch: 900, loud: 0.42 })
    voice(later(synth, 0.09), "cross")
  },
  "nearly caught"(synth, voice) {
    bar(synth, { pitch: 740, length: 0.2, loud: 0.26 })
    voice(later(synth, 0.09), "asks")
  },
  "selvage deal"(synth) {
    deal(synth)
    for (const after of [0.26, 0.4, 0.54]) snip(later(synth, after))
  },
}

export const playFolk = (synth: Synth, folk: FolkName, what: string) =>
  (OWN[`${folk} ${what}`] ?? ALL[what] ?? ALL.speaks)(synth, VOICES[folk])
