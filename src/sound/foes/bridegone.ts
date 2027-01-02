import {
  beats,
  boing,
  breath,
  creak,
  flap,
  jingle,
  knock,
  mumble,
  squeak,
  thump,
} from "../materials"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

type Sounds = Readonly<Record<string, (synth: Synth) => void>>

/** Kettles over slates: each has a note of its own, and none fits the others. */
const clatter = (synth: Synth, count: number, loud: number, seconds = 0.3) => {
  for (const [i, after] of beats(count, seconds).entries()) {
    const pitch = [523, 698, 440, 831, 587][i % 5]
    const shape = { after, length: 0.07, loud: loud * (1 - i / (count * 2)) }
    bar(synth, { pitch: vary(pitch, 0.05), ...shape })
    noise(synth, { from: 2400, q: 2, ...shape, length: 0.03 })
  }
}

/** He gives fair warning: with these he takes so much longer than they say. */
const SLOW = 1.35
const slowly = (synth: Synth): Synth => ({
  ...synth,
  pace: SLOW * (synth.pace ?? 1),
})

/** Each of his attacks has a warning of its own, to be known by ear. */
const WINDUPS: Sounds = {
  /** A boot comes out of a coat that is too narrow for it: cloth, and a leather squeak. */
  boots(usual) {
    const synth = slowly(usual)
    for (const [i, after] of [0, 0.15, 0.3].entries()) {
      const pull = { after, attack: 0.05, length: 0.1, loud: 0.3, q: 3 }
      noise(synth, { from: 500 + i * 240, to: 800 + i * 320, ...pull })
    }
    squeak(synth, { from: 420, to: 760, after: 0.36, length: 0.16, loud: 0.3 })
  },
  /** He scrapes with one foot, as bulls do, and lowers a drone. */
  feet(usual) {
    const synth = slowly(usual)
    for (const after of [0, 0.19, 0.38]) {
      const scrape = { after, attack: 0.03, length: 0.12, loud: 0.36, q: 4 }
      noise(synth, { from: 900, to: 380, ...scrape })
    }
    const drone = { attack: 0.4, length: 0.18, loud: 0.26, cutoff: 760 }
    tone(synth, { type: "sawtooth", from: 104, to: 156, ...drone })
  },
  /** A line that gives, and gives, and groans higher the further it goes down. */
  spring(usual) {
    const synth = slowly(usual)
    for (const [i, after] of [0, 0.2, 0.38].entries()) {
      const from = 130 + i * 70
      creak(synth, { from, to: from * 1.5, after, length: 0.17, loud: 0.34 })
    }
    const strain = { after: 0.1, attack: 0.3, length: 0.2, loud: 0.24 }
    tone(synth, { type: "triangle", from: 196, to: 440, ...strain })
  },
  /** A long breath in, as one draws it before a speech, and a hat goes up with it. */
  bow(usual) {
    const synth = slowly(usual)
    breath(synth, { from: 420, to: 1250, attack: 0.3, length: 0.3, loud: 0.34 })
    for (const [i, after] of [0.06, 0.24, 0.42].entries()) {
      const from = 330 + i * 110
      squeak(synth, { from, to: from * 1.3, after, length: 0.1, loud: 0.24 })
    }
  },
  /** The kettles are lifted off the roof, and begin to hum. */
  string(synth) {
    clatter(synth, 4, 0.2, 0.3)
    for (const [i, after] of [0.12, 0.34, 0.54].entries()) {
      const hum = { after, attack: 0.09, length: 0.15, loud: 0.24 + i * 0.05 }
      noise(synth, { from: 340 + i * 170, to: 800 + i * 260, q: 4, ...hum })
      bar(synth, { pitch: 294 + i * 98, ...hum, loud: 0.16 })
    }
  },
}

const STRIKES: Sounds = {
  boots(synth) {
    for (const after of [0, 0.15, 0.3]) {
      const whoosh = { after, attack: 0.03, length: 0.12, loud: 0.3, q: 1.4 }
      noise(synth, { from: 420, to: 1300, ...whoosh })
    }
  },
  /** He has made up his mind, and it is heard in all the kettles. */
  feet(synth) {
    clatter(synth, 9, 0.24, 0.6)
    mumble(synth, { pitch: 262, syllables: 3, loud: 0.2, cutoff: 1500 })
  },
  /** All of that coat goes round at once. */
  bow(synth) {
    const sweep = { attack: 0.04, length: 0.24, loud: 0.42, q: 1.4 }
    noise(synth, { from: 1400, to: 320, ...sweep })
    flap(synth, { pitch: 420, after: 0.04, loud: 0.3 })
    thump(synth, 120, 0.36)
  },
  /** It lets him go, and he wishes that it hadn't. */
  spring(synth) {
    boing(synth, { from: 180, to: 620, loud: 0.4 })
    const falls = { after: 0.3, attack: 0.08, length: 0.34, loud: 0.24 }
    tone(synth, { from: 980, to: 420, ...falls })
  },
  string(synth) {
    for (const after of [0, 0.56, 1.12]) {
      const round = { after, attack: 0.16, length: 0.24, loud: 0.34, q: 1.8 }
      noise(synth, { from: 420, to: 1150, ...round })
      bar(synth, { pitch: 392, after: after + 0.3, length: 0.14, loud: 0.16 })
    }
  },
}

/** Flat on a roof, with all that is tied to him. */
const falls = (synth: Synth) => {
  const down = { attack: 0.02, length: 0.24, loud: 0.26 }
  tone(synth, { from: 720, to: 210, ...down })
  const there = later(synth, 0.24)
  thump(there, 92, 0.6, 0.24)
  clatter(there, 7, 0.3, 0.5)
}

const ANTICS: Sounds = {
  /** He has seen somebody, and says so. */
  wakes(synth) {
    squeak(synth, { from: 392, to: 988, length: 0.26, loud: 0.34 })
    clatter(later(synth, 0.16), 6, 0.28, 0.4)
  },
  /** Soles on slates, and away. */
  bolts(synth) {
    for (const after of beats(5, 0.34, 1.3)) {
      knock(synth, { pitch: 340, after, loud: 0.16 })
    }
  },
  /** The string is tight: it twangs, and the kettles jump. This is the time to strike. */
  snaps(synth) {
    const string = { length: 0.3, loud: 0.3, attack: 0.002 }
    tone(synth, { type: "triangle", from: 392, to: 370, ...string })
    tone(synth, { type: "triangle", from: 784, to: 740, ...string, loud: 0.12 })
    clatter(later(synth, 0.05), 6, 0.3, 0.34)
  },
  /** Both feet, and then the kettles. */
  lands(synth) {
    thump(synth, 84, 0.6, 0.2)
    clatter(later(synth, 0.12), 5, 0.26)
  },
  /** Under his arm they are quiet. */
  hugs: (synth) => jingle(synth, 2, 0.1),
  cracks(synth) {
    mumble(synth, { pitch: 330, syllables: 4, loud: 0.24, cutoff: 1700 })
    clatter(synth, 5, 0.26)
  },
  /** There is no roof after this one. */
  cornered(synth) {
    squeak(synth, { from: 988, to: 294, length: 0.6, loud: 0.34 })
    creak(synth, { from: 130, to: 90, after: 0.5, length: 0.4, loud: 0.2 })
  },
  tripped(synth) {
    bell(synth, { pitch: 659, length: 0.5, loud: 0.2, bent: 0.04 })
    falls(synth)
  },
  slips: (synth) => clatter(synth, 7, 0.3, 0.45),
  dropped(synth) {
    boing(synth, { from: 440, to: 130, loud: 0.34 })
    for (const after of beats(4, 0.3))
      flap(synth, { pitch: 700, after, loud: 0.24 })
    falls(later(synth, 0.14))
  },
  booted(synth) {
    thump(synth, 140, 0.5)
    squeak(synth, { from: 620, to: 260, after: 0.06, length: 0.2, loud: 0.3 })
  },
  /** Round and round and round, and a knot. */
  tied(synth) {
    for (const [i, after] of [0, 0.1, 0.18, 0.24].entries()) {
      const wind = { after, attack: 0.02, length: 0.07, loud: 0.3, q: 3 }
      noise(synth, { from: 600 + i * 300, to: 1100 + i * 300, ...wind })
    }
    falls(later(synth, 0.26))
  },
}

/** The boss: a bridegroom who has been out of breath for a hundred years. */
export const bridegone: Partial<FoeVoice> = {
  windup: (synth, attack) => WINDUPS[attack]?.(synth),
  strike: (synth, attack) => STRIKES[attack]?.(synth),
  antics: ANTICS,
  rest(synth, { attack }) {
    if (attack !== "pant") return
    for (const [i, after] of [0, 0.34, 0.68].entries()) {
      const puff = { after, attack: 0.09, length: 0.12, loud: 0.2 - i * 0.03 }
      breath(synth, { from: i % 2 ? 420 : 760, to: i % 2 ? 300 : 980, ...puff })
    }
  },
  hit(synth) {
    thump(synth, vary(170, 0.06), 0.3, 0.1)
    bar(synth, { pitch: vary(587, 0.05), length: 0.06, loud: 0.14 })
  },
  /** The two notes of a wedding that was called off, and then the two that were missing. */
  fell(synth) {
    clatter(synth, 8, 0.26, 0.7)
    for (const [i, pitch] of [392, 523, 659, 784].entries()) {
      bell(synth, { pitch, after: 0.9 + i * 0.3, length: 2, loud: 0.2 })
    }
  },
}
