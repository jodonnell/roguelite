import { ATTACKS, LAST_SIGN } from "@/src/sim/foes/hundredwightAttacks"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { bar, bell, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

type Sounds = Readonly<Record<string, (synth: Synth) => void>>

/** Each of his attacks has a warning of its own, to be known by ear. */
const WINDUPS: Sounds = {
  /** He goes down on his knees: a groan that sinks, and a chain that tightens. */
  heave(synth) {
    const groan = { attack: 0.36, length: 0.24, loud: 0.3, cutoff: 620 }
    tone(synth, { type: "sawtooth", from: 118, to: 62, ...groan })
    for (let i = 0; i < 5; i += 1) {
      const link = { after: i * 0.1, length: 0.05, loud: 0.16, q: 9 }
      noise(synth, { from: 900 + i * 180, ...link })
    }
  },
  /** His lid creaks open, and the little ones in him squeak, each higher. */
  ounces(synth) {
    const creak = { after: 0.1, attack: 0.1, length: 0.12, loud: 0.24, q: 9 }
    noise(synth, { from: 300, to: 820, ...creak })
    for (const [i, after] of [0, 0.15, 0.3, 0.42].entries()) {
      const from = 620 + i * 150
      const shape = { after, length: 0.1, loud: 0.22 }
      tone(synth, { type: "triangle", from, to: from * 1.35, ...shape })
    }
  },
  /** His ring is swung back over the brass: a scrape that rises. */
  whirl(synth) {
    const shape = { attack: 0.34, length: 0.16, loud: 0.34, q: 5 }
    noise(synth, { from: 420, to: 1900, ...shape })
    tone(synth, { from: 150, to: 340, attack: 0.34, length: 0.16, loud: 0.2 })
  },
  /** A spring that is pressed down by something far too heavy for it. */
  leap(synth) {
    for (const [i, after] of [0, 0.16, 0.32].entries()) {
      const press = { after, attack: 0.05, length: 0.11, loud: 0.3, q: 12 }
      noise(synth, { from: 560 - i * 90, to: 380 - i * 60, ...press })
    }
    const strain = { attack: 0.38, length: 0.15, loud: 0.26, cutoff: 800 }
    tone(synth, { type: "triangle", from: 240, to: 84, ...strain })
  },
  /** His ring is swung back past his ear: it hums, louder and higher. */
  bowl(synth) {
    for (const [i, after] of [0, 0.2, 0.4].entries()) {
      const hum = { after, attack: 0.08, length: 0.12, loud: 0.2 + i * 0.05 }
      bar(synth, { pitch: 262 + i * 66, ...hum })
      noise(synth, { from: 380 + i * 160, to: 900 + i * 260, ...hum, q: 4 })
    }
  },
  /** A small wheel squeals along the rail, and stops. */
  plumb(synth) {
    for (let i = 0; i < 6; i += 1) {
      const turn = { after: i * 0.085, length: 0.06, loud: 0.2 }
      const from = 1180 + (i % 2) * 210
      tone(synth, { type: "triangle", from, to: from * 0.9, ...turn })
    }
    const load = { attack: 0.3, length: 0.24, loud: 0.26, cutoff: 700 }
    tone(synth, { type: "sawtooth", from: 74, to: 98, ...load })
  },
  /** He looks up and sighs, and the hook rattles along its rail to him. */
  hang(synth) {
    const sigh = { attack: 0.24, hold: 0.08, length: 0.25, loud: 0.24 }
    tone(synth, { from: 196, to: 330, ...sigh })
    for (let i = 0; i < 7; i += 1) {
      const from = 1500 + (i % 2) * 300
      noise(synth, { from, after: i * 0.08, length: 0.03, loud: 0.14, q: 6 })
    }
  },
}

const whoosh = (synth: Synth) => {
  const up = { attack: 0.05, hold: 0.06, length: 0.34, loud: 0.3 }
  noise(synth, { from: 260, to: 980, q: 1.2, ...up })
}
const STRIKES: Sounds = {
  heave: whoosh,
  leap: whoosh,
  ounces(synth) {
    noise(synth, { from: 700, to: 2100, length: 0.18, loud: 0.26 })
  },
  whirl(synth) {
    for (const after of [0, 0.17, 0.34]) {
      const round = { after, attack: 0.05, length: 0.1, loud: 0.32, q: 1.6 }
      noise(synth, { from: 480, to: 1150, ...round })
    }
  },
  /** Iron over old boards. */
  bowl(synth) {
    noise(synth, { from: 240, to: 150, attack: 0.04, length: 0.8, loud: 0.3 })
    bar(synth, { pitch: 330, length: 0.3, loud: 0.22 })
  },
  /** For a moment nothing holds it. */
  plumb(synth) {
    const tick = { length: 0.04, loud: 0.22, q: 8 }
    noise(synth, { from: 1900, ...tick })
    noise(synth, { from: 1500, after: 0.1, ...tick })
  },
  hang(synth) {
    bar(synth, { pitch: 392, length: 0.4, loud: 0.3 })
  },
}

/** A hundredweight of iron comes down on brass. */
const thud = (synth: Synth, loud: number) => {
  tone(synth, { from: 120, to: 32, length: 0.46, loud: 0.8 * loud })
  noise(synth, {
    filter: "lowpass",
    from: 800,
    to: 140,
    length: 0.28,
    loud: 0.5 * loud,
  })
  bell(synth, { pitch: 98, length: 1.6, loud: 0.4 * loud, bent: 0.03 })
}

/** What he does beside his attacks, by the word that he has for it. */
const ANTICS: Sounds = {
  /** Up he goes: the better the plunge was, the longer he will be up there. */
  thrown(synth) {
    tone(synth, { from: 130, to: 520, attack: 0.03, length: 0.5, loud: 0.3 })
    whoosh(synth)
  },
  /** He pants, in and out, with a creak of iron in each breath. */
  spent(synth) {
    for (const [i, after] of [0, 0.36, 0.72].entries()) {
      const breath = {
        attack: 0.1,
        length: 0.14,
        loud: 0.26 - i * 0.04,
        q: 1.4,
      }
      noise(synth, { from: 320, to: 620, after, ...breath })
      noise(synth, { from: 560, to: 240, after: after + 0.18, ...breath })
      const creak = { attack: 0.08, length: 0.16, loud: 0.16 }
      tone(synth, { from: 104, to: 84, after: after + 0.18, ...creak })
    }
  },
  /** Boards break, one after the other, and then he is in them. */
  stuck(synth) {
    thud(synth, 0.8)
    for (const [i, after] of [0, 0.05, 0.13, 0.24].entries()) {
      const board = { after, length: 0.07, loud: 0.34 - i * 0.05, q: 3 }
      noise(synth, { from: 1300 - i * 220, to: 420, ...board })
    }
    const gulp = { after: 0.34, attack: 0.03, length: 0.2, loud: 0.24 }
    tone(synth, { from: 250, to: 130, ...gulp })
  },
  /** A small squeak, and then the lowest and softest sound that he has. */
  hugs(synth) {
    const squeak = { length: 0.12, loud: 0.2 }
    tone(synth, { type: "triangle", from: 880, to: 1175, ...squeak })
    for (const [i, pitch] of [147, 220, 294].entries()) {
      const hum = { after: 0.12 + i * 0.13, attack: 0.1, length: 0.7 }
      tone(synth, { from: pitch, to: pitch, loud: 0.2, ...hum })
    }
  },
  jumps: whoosh,
  flings(synth) {
    tone(synth, { from: 220, to: 990, attack: 0.02, length: 0.4, loud: 0.26 })
    noise(synth, { from: 500, to: 2300, attack: 0.03, length: 0.3, loud: 0.24 })
  },
  /** He is met in the air: a bell that rings true, once. */
  met(synth) {
    thud(synth, 0.7)
    bell(synth, { pitch: 294, length: 2.2, loud: 0.5, bent: 0.004 })
  },
  lands: (synth) => thud(synth, 1),
  /** On his head: his ring clatters, and one ounce of him rolls away. */
  over(synth) {
    thud(synth, 1)
    for (const [i, after] of [0.16, 0.27, 0.36, 0.43, 0.48].entries()) {
      const pitch = 523 + i * 40
      const again = { after, length: 0.09, loud: 0.24 - i * 0.03 }
      bar(synth, { pitch, ...again })
    }
  },
  /** He gets up, one joint after the other. */
  rises(synth) {
    for (const [i, after] of [0, 0.12, 0.22].entries()) {
      const joint = { after, attack: 0.03, length: 0.08, loud: 0.24, q: 9 }
      noise(synth, { from: 360 + i * 140, to: 520 + i * 160, ...joint })
    }
    const huff = { after: 0.1, attack: 0.06, length: 0.2, loud: 0.22 }
    tone(synth, { from: 110, to: 160, ...huff })
  },
  "lets go"(synth) {
    tone(synth, { from: 880, to: 160, attack: 0.02, length: 0.4, loud: 0.26 })
  },
  "has his ring"(synth) {
    bar(synth, { pitch: 392, length: 0.3, loud: 0.26 })
  },
  trips(synth) {
    thud(synth, 0.6)
    bell(synth, { pitch: 392, length: 1.6, loud: 0.4, bent: 0.02 })
  },
  bonked(synth) {
    thud(synth, 0.8)
    bar(synth, { pitch: 196, length: 0.5, loud: 0.4 })
  },
  thuds: (synth) => thud(synth, 1),
  catches(synth) {
    bar(synth, { pitch: 523, length: 0.35, loud: 0.3 })
  },
  slips(synth) {
    tone(synth, { from: 620, to: 150, attack: 0.03, length: 0.32, loud: 0.24 })
  },
  "holds on"(synth) {
    noise(synth, { from: 900, to: 500, attack: 0.03, length: 0.16, loud: 0.3 })
  },
}

/** So many seconds each of his warnings says that it lasts. */
const TOLD = 0.6
/** The last sign is the same before every blow: his heart rings, as it flares up. */
const ring = (synth: Synth, after: number) => {
  bell(synth, { pitch: 1175, after, length: 0.24, loud: 0.26, bent: 0.002 })
  bar(synth, { pitch: 1760, after, length: 0.12, loud: 0.16 })
}

/** The boss: the weight that the moon hung on. All of him is iron, but his heart. */
export const hundredwight: Partial<FoeVoice> = {
  windup(synth, attack) {
    if (!(attack in ATTACKS)) return
    const { windupSteps } = ATTACKS[attack]
    const slow = windupSteps / STEPS_PER_SECOND / TOLD
    WINDUPS[attack]?.({ ...synth, pace: slow * (synth.pace ?? 1) })
    ring(synth, (windupSteps - LAST_SIGN) / STEPS_PER_SECOND)
  },
  strike: (synth, attack) => STRIKES[attack]?.(synth),
  antics: ANTICS,
  hit(synth) {
    bar(synth, { pitch: vary(139, 0.04), length: 0.16, loud: 0.34 })
    noise(synth, { from: vary(1500, 0.1), q: 0.8, length: 0.04, loud: 0.2 })
  },
  fell(synth) {
    // The hook has him, and a note that has waited for long is let go.
    bar(synth, { pitch: 392, length: 0.5, loud: 0.3 })
    for (const [i, pitch] of [294, 440, 587, 880].entries()) {
      bell(synth, { pitch, after: 0.7 + i * 0.42, length: 2, loud: 0.2 })
    }
  },
}
