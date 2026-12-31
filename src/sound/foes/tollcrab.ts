import { bell, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** Each of its attacks has a warning of its own, to be known by ear. */
const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** It heaves its bell up: a groan that rises, and the creak of a yoke. */
  toll(synth) {
    const wobble = { rate: 7, depth: 7 }
    const shape = { attack: 0.6, length: 0.2, loud: 0.28, cutoff: 700 }
    tone(synth, { type: "sawtooth", from: 55, to: 165, wobble, ...shape })
    for (let i = 0; i < 4; i += 1) {
      const after = i * 0.18
      const from = 620 + i * 90
      noise(synth, { from, after, attack: 0.05, length: 0.1, loud: 0.3, q: 14 })
    }
  },
  /** Its claws tap the floor, faster and faster. */
  scuttle(synth) {
    let after = 0
    for (let i = 0; i < 11; i += 1) {
      const from = 520 + i * 55
      const shape = { after, length: 0.04, loud: 0.2 + i * 0.015, cutoff: 2400 }
      tone(synth, { type: "square", from, to: from / 2, ...shape })
      after += 0.1 - i * 0.007
    }
  },
  /** Chips rattle in the crack: small bells, going up. */
  peal(synth) {
    ;[587, 698, 784, 880, 1047, 1175].forEach((pitch, i) => {
      const after = i * 0.11
      bell(synth, { pitch, after, length: 0.3, loud: 0.2, bent: 0.02 })
    })
  },
  /** The same note from far off, again and again, and nearer each time. */
  echo(synth) {
    for (let i = 0; i < 4; i += 1) {
      const after = i * 0.19
      bell(synth, { pitch: 147, after, length: 0.36, loud: 0.12 + i * 0.07 })
    }
  },
  /** A rope runs over a wheel. */
  hang(synth) {
    for (let i = 0; i < 7; i += 1) {
      const shape = { after: i * 0.1, attack: 0.02, length: 0.05, q: 9 }
      noise(synth, { from: 420 + i * 130, loud: 0.34, ...shape })
    }
  },
  /** The rope creaks, and gives way. */
  drop(synth) {
    const wobble = { rate: 31, depth: 40 }
    const shape = { attack: 0.4, length: 0.12, loud: 0.26, cutoff: 1800 }
    tone(synth, { type: "sawtooth", from: 240, to: 620, wobble, ...shape })
  },
  /** It swings the bell round and round, quicker and quicker. */
  fling(synth) {
    let after = 0
    for (let i = 0; i < 5; i += 1) {
      const shape = { after, attack: 0.06, length: 0.07, loud: 0.3 + i * 0.03 }
      noise(synth, { from: 300 + i * 90, to: 900 + i * 220, q: 3, ...shape })
      after += 0.2 - i * 0.02
    }
  },
  /** A hum that swells: whoever is on the bell feels it first. */
  shrug(synth) {
    const wobble = { rate: 21, depth: 16 }
    const shape = { attack: 0.5, length: 0.12, loud: 0.34, cutoff: 1500 }
    tone(synth, { type: "triangle", from: 196, to: 392, wobble, ...shape })
  },
}

/** The boss: a cracked bell, with a crab in it. */
export const tollcrab: Partial<FoeVoice> = {
  windup(synth, attack) {
    WINDUPS[attack]?.(synth)
  },
  strike(synth, attack) {
    if (attack === "peal") {
      bell(synth, { pitch: 392, length: 1.2, loud: 0.4, bent: 0.03 })
      noise(synth, { from: 700, to: 2600, length: 0.3, loud: 0.3 })
    } else if (attack === "scuttle") {
      const shape = { attack: 0.08, hold: 0.35, length: 0.4, loud: 0.4 }
      noise(synth, { filter: "lowpass", from: 260, to: 520, ...shape })
    } else if (attack === "hang" || attack === "drop") {
      const shape = { attack: 0.1, length: 0.4, loud: 0.35 }
      const [from, to] = attack === "hang" ? [300, 1200] : [1400, 200]
      noise(synth, { from, to, ...shape })
    } else if (attack === "fling") {
      bell(synth, { pitch: 220, length: 1.8, loud: 0.45, bent: 0.05 })
      noise(synth, { from: 500, to: 1600, hold: 0.5, length: 0.6, loud: 0.3 })
    } else if (attack === "shrug") {
      bell(synth, { pitch: 294, length: 1.4, loud: 0.6, bent: 0.02 })
      noise(synth, { from: 300, to: 1800, length: 0.35, loud: 0.35 })
    } else {
      bell(synth, { pitch: 147, length: 2.6, loud: 0.62, bent: 0.018 })
    }
  },
  hit(synth) {
    const pitch = vary(440, 0.03)
    bell(synth, { pitch, length: 0.5, loud: 0.3, bent: 0.03 })
  },
}
