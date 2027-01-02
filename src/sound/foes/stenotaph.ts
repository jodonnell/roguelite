import { ATTACKS, LAST_SIGN } from "@/src/sim/foes/stenotaphAttacks"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { bar, bell, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

type Sounds = Readonly<Record<string, (synth: Synth) => void>>

/** A nib on paper: short and dry, and never twice alike. */
const scratch = (synth: Synth, after: number, from: number, loud = 0.24) => {
  const shape = { after, attack: 0.02, length: 0.05, loud, q: 4 }
  noise(synth, { from: vary(from, 0.06), to: from * 1.4, ...shape })
}

/**
 * Each of his attacks has a warning of its own, to be known by ear. They go as he does: he
 * gathers, it gets louder, and then it breaks off while he holds his breath.
 */
const WINDUPS: Sounds = {
  /** Stone on stone: he goes down on his knees, and presses himself together. */
  stamp(synth) {
    const grind = { after: 0.1, attack: 0.3, length: 0.14, q: 1.4 }
    noise(synth, { from: 520, to: 210, ...grind, loud: 0.38 })
    for (const [i, after] of [0.44, 0.56, 0.66].entries()) {
      const creak = { after, attack: 0.05, length: 0.06, loud: 0.3, q: 3 }
      noise(synth, { from: 260 + i * 90, to: 330 + i * 110, ...creak })
    }
    const pressed = { after: 0.1, attack: 0.6, length: 0.12, loud: 0.36 }
    tone(synth, { from: 62, to: 165, ...pressed })
  },
  /** Stone creaks, farther and farther back, and his arms row in the air. */
  flop(synth) {
    for (const [i, after] of [0.1, 0.32, 0.5, 0.64].entries()) {
      const creak = { after, attack: 0.1, length: 0.1, loud: 0.34, q: 3 }
      noise(synth, { from: 360 - i * 45, to: 190 - i * 20, ...creak })
    }
    for (const after of [0.56, 0.7, 0.84]) {
      const row = { after, attack: 0.05, length: 0.07, loud: 0.16, q: 1.2 }
      noise(synth, { from: 700, to: 1500, ...row })
    }
    const back = { after: 0.1, attack: 0.6, length: 0.16, loud: 0.34 }
    tone(synth, { from: 130, to: 55, ...back })
  },
  /** His pen goes up and up, with all of its feather. */
  cross(synth) {
    for (const [after, from, attack] of [
      [0.1, 800, 0.24],
      [0.46, 1300, 0.34],
    ]) {
      const rustle = { after, attack, length: 0.12, loud: 0.32, q: 3 }
      noise(synth, { from, to: from * 2.1, ...rustle })
      const sings = { after, attack, length: 0.12, loud: 0.14 }
      tone(synth, { from: from / 4, to: from / 2.2, ...sings })
    }
  },
  /** He clears his throat, twice. */
  reads(synth) {
    for (const [after, from] of [
      [0.08, 165],
      [0.36, 208],
    ]) {
      const ahem = { after, attack: 0.08, length: 0.18, loud: 0.36 }
      tone(synth, { type: "triangle", from, to: from * 0.8, ...ahem })
      noise(synth, { from: from * 3, to: from * 2, ...ahem, q: 2 })
    }
  },
  /** One note, as straight as the line that he is going to draw. */
  rule(synth) {
    const held = { after: 0.1, attack: 0.3, hold: 0.36, length: 0.1 }
    tone(synth, { type: "triangle", from: 440, ...held, loud: 0.24 })
    tone(synth, { from: 660, ...held, loud: 0.14 })
    const drawn = { after: 0.1, attack: 0.5, length: 0.14, loud: 0.2, q: 4 }
    noise(synth, { from: 900, to: 1500, ...drawn })
  },
  /** A drop swells: it climbs and climbs, and wants to fall. */
  stop(synth) {
    tone(synth, { from: 110, to: 440, attack: 0.72, length: 0.1, loud: 0.34 })
    for (const [i, after] of [0, 0.26, 0.44, 0.58, 0.68].entries()) {
      const tick = { after, attack: 0.02, length: 0.07, loud: 0.3, q: 6 }
      noise(synth, { from: 900 + i * 180, ...tick })
    }
  },
  /** The pen goes to and fro over a whole page, and two notes hold their breath. */
  stays(synth) {
    for (const [i, after] of [0, 0.26, 0.52, 0.78].entries()) {
      const [from, to] = i % 2 ? [2300, 1100] : [1100, 2300]
      const stroke = { after, attack: 0.16, length: 0.1, loud: 0.32, q: 4 }
      noise(synth, { from, to, ...stroke })
    }
    for (const from of [330, 494]) {
      const held = { attack: 0.3, hold: 0.7, length: 0.12, loud: 0.13 }
      tone(synth, { type: "triangle", from, ...held })
    }
  },
}

/** His spectacles fall back onto his nose: the last that is heard before each blow. */
const clicks = (synth: Synth, after: number) => {
  bar(synth, { pitch: 1976, after, length: 0.2, loud: 0.3 })
  noise(synth, { from: 5200, to: 3600, after, length: 0.03, loud: 0.26 })
}

const STRIKES: Sounds = {
  flop(synth) {
    noise(synth, { from: 700, to: 200, length: 0.16, loud: 0.34 })
  },
  /** He drones, as whoever reads out minutes. */
  reads(synth) {
    for (const [i, pitch] of [147, 147, 165, 147, 131].entries()) {
      const word = { after: i * 0.22, attack: 0.04, length: 0.14, loud: 0.2 }
      tone(synth, { type: "triangle", from: pitch, to: pitch * 0.96, ...word })
    }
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
  /** His pen sets off, and hardly keeps up. */
  writes(synth) {
    for (let i = 0; i < 9; i += 1) scratch(synth, i * 0.13, 1700, 0.2)
  },
  stamps(synth) {
    tone(synth, { from: 130, to: 34, length: 0.42, loud: 0.8 })
    noise(synth, { from: 340, to: 120, length: 0.3, loud: 0.4 })
  },
  /** He goes over: stone grinds, and holds its breath on the edge. */
  caught(synth) {
    noise(synth, { from: 420, to: 150, attack: 0.1, length: 0.4, loud: 0.42 })
    tone(synth, { from: 165, to: 82, length: 0.5, loud: 0.46 })
    bar(synth, { pitch: 330, after: 0.1, length: 0.6, loud: 0.34 })
  },
  flops(synth) {
    ANTICS.stamps(synth)
    bar(synth, { pitch: 165, after: 0.04, length: 0.5, loud: 0.3 })
  },
  /** By his own word: the desk bell falls off the desk. */
  "own word"(synth) {
    bar(synth, { pitch: 247, length: 0.6, loud: 0.44 })
    noise(synth, { from: 2600, to: 600, length: 0.2, loud: 0.36 })
    ANTICS.caught(synth)
    for (const [i, after] of [0.1, 0.24, 0.35, 0.43].entries()) {
      bell(synth, { pitch: 988 + i * 60, after, length: 0.4, loud: 0.22 })
    }
  },
  stands(synth) {
    noise(synth, { from: 300, to: 170, length: 0.2, loud: 0.34 })
    bar(synth, { pitch: 523, after: 0.12, length: 0.18, loud: 0.18 })
  },
}

/** The boss: a gravestone. Whatever he says sounds of stone, paper or a small bell. */
export const stenotaph: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 3 === 0) scratch(synth, 0, 1900, 0.12)
  },
  windup(synth, attack) {
    ;(WINDUPS[attack] ?? WINDUPS.stamp)(synth)
    const { windupSteps } = ATTACKS[attack] ?? ATTACKS.stamp
    clicks(synth, (windupSteps - LAST_SIGN) / STEPS_PER_SECOND)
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
