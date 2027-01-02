import { bar, bell, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

type Sounds = Readonly<Record<string, (synth: Synth) => void>>

/** A nib on paper: short and dry, and never twice alike. */
const scratch = (synth: Synth, after: number, from: number, loud = 0.24) => {
  const shape = { after, attack: 0.02, length: 0.05, loud, q: 4 }
  noise(synth, { from: vary(from, 0.06), to: from * 1.4, ...shape })
}

/** Each of his attacks has a warning of its own, to be known by ear. */
const WINDUPS: Sounds = {
  /** Stone on stone: he goes down on his knees. */
  stamp(synth) {
    const grind = { attack: 0.34, length: 0.2, loud: 0.42, q: 1.4 }
    noise(synth, { from: 210, to: 520, ...grind })
    tone(synth, { from: 74, to: 148, attack: 0.34, length: 0.2, loud: 0.36 })
  },
  /** Two long strokes of the pen, the second higher. */
  cross(synth) {
    for (const [after, from] of [
      [0, 1300],
      [0.34, 2000],
    ]) {
      const stroke = { after, attack: 0.18, length: 0.12, loud: 0.34, q: 5 }
      noise(synth, { from, to: from * 1.7, ...stroke })
      const sings = { after, attack: 0.18, length: 0.12, loud: 0.12 }
      tone(synth, { from: from / 4, to: from / 2.6, ...sings })
    }
  },
  /** The pen goes round and round in the ink. */
  blots(synth) {
    for (const [i, after] of [0, 0.15, 0.3, 0.43].entries()) {
      const from = 240 + i * 90
      const drop = { after, attack: 0.03, length: 0.09, loud: 0.3 }
      tone(synth, { from, to: from * 1.9, ...drop })
    }
  },
  /** One note, as straight as the line that he is going to draw. */
  rule(synth) {
    const held = { attack: 0.16, hold: 0.32, length: 0.15 }
    tone(synth, { type: "triangle", from: 440, ...held, loud: 0.24 })
    tone(synth, { from: 660, ...held, loud: 0.14 })
  },
  /** A drop swells: it climbs and climbs, and wants to fall. */
  stop(synth) {
    tone(synth, { from: 110, to: 440, attack: 0.74, length: 0.14, loud: 0.34 })
    for (const [i, after] of [0, 0.26, 0.44, 0.58, 0.68, 0.76].entries()) {
      const tick = { after, attack: 0.02, length: 0.07, loud: 0.3, q: 6 }
      noise(synth, { from: 900 + i * 180, ...tick })
    }
  },
  /** The pen goes to and fro over a whole page, and two notes hold their breath. */
  stays(synth) {
    for (const [i, after] of [0, 0.26, 0.52, 0.78, 1.02].entries()) {
      const [from, to] = i % 2 ? [2300, 1100] : [1100, 2300]
      const stroke = { after, attack: 0.16, length: 0.1, loud: 0.32, q: 4 }
      noise(synth, { from, to, ...stroke })
    }
    for (const from of [330, 494]) {
      const held = { attack: 0.3, hold: 0.75, length: 0.25, loud: 0.13 }
      tone(synth, { type: "triangle", from, ...held })
    }
  },
  /** Somebody large breathes in, through leather. */
  bellows(synth) {
    const breath = { attack: 0.46, length: 0.2, loud: 0.38, q: 1.8 }
    noise(synth, { from: 320, to: 1300, ...breath })
    for (const [i, after] of [0, 0.2, 0.4].entries()) {
      const creak = { after, attack: 0.03, length: 0.12, loud: 0.2 }
      tone(synth, { type: "triangle", from: 150 + i * 40, to: 220, ...creak })
    }
  },
  /** Linen flaps far above, nearer each time. */
  quilt(synth) {
    for (const [i, after] of [0, 0.2, 0.39, 0.56].entries()) {
      const flap = { after, attack: 0.03, length: 0.09, loud: 0.2 + i * 0.06 }
      noise(synth, { from: 500, to: 900 + i * 160, ...flap })
    }
  },
  /** A cracked bell far away, and a rope that is wound up. */
  clapper(synth) {
    for (const [i, after] of [0, 0.14, 0.28, 0.42].entries()) {
      const click = { after, attack: 0.02, length: 0.08, loud: 0.26, q: 7 }
      noise(synth, { from: 620 + i * 190, ...click })
    }
    const hum = { attack: 0.46, length: 0.2, loud: 0.26 }
    tone(synth, { from: 98, to: 196, ...hum })
  },
}

const STRIKES: Sounds = {
  bellows(synth) {
    noise(synth, { from: 900, to: 300, length: 0.5, loud: 0.4 })
  },
  quilt(synth) {
    noise(synth, { from: 1100, to: 200, attack: 0.1, length: 0.3, loud: 0.4 })
  },
  clapper(synth) {
    bell(synth, { pitch: 98, length: 1.8, loud: 0.42, bent: 0.03 })
    const sweeps = { attack: 0.3, length: 0.4, loud: 0.3 }
    noise(synth, { from: 240, to: 700, ...sweeps })
  },
  stamp(synth) {
    const up = { attack: 0.05, hold: 0.06, length: 0.34, loud: 0.3 }
    noise(synth, { from: 260, to: 980, q: 1.2, ...up })
  },
  cross(synth) {
    for (const after of [0, 0.07]) {
      noise(synth, { from: 3000, to: 700, after, length: 0.13, loud: 0.42 })
    }
  },
  blots(synth) {
    noise(synth, { from: 700, to: 2100, length: 0.18, loud: 0.26 })
  },
  stop(synth) {
    tone(synth, { from: 196, to: 41, length: 0.5, loud: 0.8 })
    noise(synth, { from: 900, to: 160, length: 0.24, loud: 0.5 })
  },
  stays(synth) {
    for (const after of [0, 0.05, 0.1, 0.15]) {
      noise(synth, { from: 3600, to: 600, after, length: 0.16, loud: 0.34 })
    }
  },
  rule(synth) {
    noise(synth, { from: 1200, to: 4200, length: 0.2, loud: 0.4, q: 2 })
    bar(synth, { pitch: 440, length: 0.24, loud: 0.26 })
  },
}

const turned = (synth: Synth) => {
  const page = { attack: 0.22, length: 0.4, loud: 0.34, q: 0.9 }
  noise(synth, { from: 900, to: 3000, ...page })
  tone(synth, { from: 90, to: 60, after: 0.5, length: 0.3, loud: 0.4 })
}

/** What he does beside his attacks, by the word that he has for it. */
const ANTICS: Sounds = {
  /** The little bell on his desk: somebody is here. */
  "looks up"(synth) {
    bell(synth, { pitch: 988, length: 0.9, loud: 0.26 })
    bell(synth, { pitch: 988, after: 0.16, length: 1.1, loud: 0.2 })
  },
  /** He leafs back to somebody whom he knows, and taps his pen on the place. */
  "has an idea"(synth) {
    for (const after of [0.05, 0.22, 0.36]) {
      const leaf = { after, attack: 0.07, length: 0.1, loud: 0.26, q: 1 }
      noise(synth, { from: 1100, to: 2600, ...leaf })
    }
    for (const after of [0.7, 0.84]) {
      bar(synth, { pitch: 659, after, length: 0.14, loud: 0.24 })
    }
  },
  /** A large page is turned. */
  "page 1": (synth) => turned(synth),
  "page 2": (synth) => turned(synth),
  "page 3": (synth) => turned(synth),
  stamps(synth) {
    tone(synth, { from: 130, to: 34, length: 0.42, loud: 0.8 })
    noise(synth, { from: 340, to: 120, length: 0.3, loud: 0.4 })
  },
  inks(synth) {
    tone(synth, { from: 620, to: 190, length: 0.16, loud: 0.3 })
  },
  /** He goes over: stone grinds, and holds its breath on the edge. */
  caught(synth) {
    noise(synth, { from: 420, to: 150, attack: 0.1, length: 0.4, loud: 0.42 })
    tone(synth, { from: 165, to: 82, length: 0.5, loud: 0.46 })
    bar(synth, { pitch: 330, after: 0.1, length: 0.6, loud: 0.34 })
  },
  "mid word"(synth) {
    bar(synth, { pitch: 247, length: 0.6, loud: 0.44 })
    noise(synth, { from: 2600, to: 600, length: 0.2, loud: 0.36 })
    ANTICS.caught(synth)
  },
  /** He goes over: stone grinds, and holds its breath on the edge. */
  leans(synth) {
    noise(synth, { from: 420, to: 150, attack: 0.1, length: 0.4, loud: 0.42 })
    tone(synth, { from: 165, to: 82, length: 0.5, loud: 0.46 })
    bar(synth, { pitch: 330, after: 0.1, length: 0.6, loud: 0.34 })
  },
  /** All his sheets go up into the air. */
  "loses his page"(synth) {
    for (const [i, after] of [0, 0.07, 0.15, 0.25, 0.38].entries()) {
      const sheet = { after, attack: 0.03, length: 0.1, loud: 0.28 - i * 0.03 }
      noise(synth, { from: 1500 + i * 260, to: 3200, q: 1, ...sheet })
    }
  },
  /** By his own word: the desk bell falls off the desk. */
  "own word"(synth) {
    ANTICS["mid word"](synth)
    for (const [i, after] of [0.1, 0.24, 0.35, 0.43].entries()) {
      bell(synth, { pitch: 988 + i * 60, after, length: 0.4, loud: 0.22 })
    }
  },
  stands(synth) {
    noise(synth, { from: 300, to: 170, length: 0.2, loud: 0.34 })
    bar(synth, { pitch: 523, after: 0.12, length: 0.18, loud: 0.18 })
  },
}

/** He takes his time: his warnings last so much longer than they say, but for two. */
const SLOW = 1.35
const IDEAS = ["stop", "stays"]

/** The boss: a gravestone. Whatever he says sounds of stone, paper or a small bell. */
export const stenotaph: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 3 === 0) scratch(synth, 0, 1900, 0.12)
  },
  windup(synth, attack) {
    const pace = IDEAS.includes(attack) ? 1 : SLOW
    const slow = { ...synth, pace: pace * (synth.pace ?? 1) }
    ;(WINDUPS[attack] ?? WINDUPS.stamp)(slow)
  },
  strike: (synth, attack) => (STRIKES[attack] ?? STRIKES.stamp)(synth),
  antics: ANTICS,
  hit(synth) {
    noise(synth, { from: vary(620, 0.1), q: 1.4, length: 0.06, loud: 0.36 })
    tone(synth, { from: vary(180, 0.06), to: 120, length: 0.08, loud: 0.3 })
  },
  fell(synth) {
    // He is still for the first time. Then somebody else writes.
    tone(synth, { from: 98, to: 49, length: 0.9, loud: 0.5 })
    for (let i = 0; i < 9; i += 1) scratch(synth, 0.7 + i * 0.16, 1500, 0.2)
    for (const [i, pitch] of [330, 415, 494, 659].entries()) {
      bell(synth, { pitch, after: 2.3 + i * 0.36, length: 2, loud: 0.17 })
    }
  },
}

/** A blow is about to be done once more: it is heard backwards, before it is. */
export const readsOut = (synth: Synth) => {
  const back = { attack: 0.3, length: 0.05, loud: 0.26, q: 2.4 }
  noise(synth, { from: 700, to: 2600, ...back })
  tone(synth, { from: 330, to: 494, attack: 0.3, length: 0.05, loud: 0.1 })
}
