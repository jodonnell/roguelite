import { LAST_SIGN, LANDS, WINDUP_STEPS } from "@/src/sim/foes/buttress"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { bar, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const SNORTS_AT = (WINDUP_STEPS - LAST_SIGN) / STEPS_PER_SECOND
const LANDS_AT = LANDS / STEPS_PER_SECOND

/** Stone on slate: a hoof is set down, and grinds. */
const hoof = (synth: Synth, after: number, loud: number) => {
  const scrape = { after, attack: 0.05, length: 0.12, loud, q: 1.8 }
  noise(synth, { from: 300, to: 760, ...scrape })
  tone(synth, { from: 190, to: 84, after, length: 0.09, loud: loud * 0.9 })
}

/** It is always the same long before the blow: one learns to go when it snorts. */
const snort = (synth: Synth, after: number, loud: number) => {
  const air = { after, attack: 0.012, length: 0.15, loud, q: 0.9 }
  noise(synth, { from: 1700, to: 520, ...air })
  const nose = { rate: 34, depth: 30 }
  const hum = { after, length: 0.13, loud: loud * 0.6, cutoff: 900 }
  tone(synth, { type: "sawtooth", from: 150, to: 96, wobble: nose, ...hum })
}

/** A bleat, as of somebody who is two hundred years old. */
const bleat = (synth: Synth, after: number, pitch: number, loud: number) =>
  tone(synth, {
    type: "sawtooth",
    from: pitch,
    to: pitch * 0.86,
    wobble: { rate: 15, depth: pitch * 0.09 },
    cutoff: 1100,
    after,
    attack: 0.02,
    length: 0.2,
    loud,
  })

/** A goat of stone. It starts, heaves itself up in two heaves, groans, and snorts. */
export const buttress: Partial<FoeVoice> = {
  windup(synth) {
    bleat(synth, 0, vary(250, 0.03), 0.16)
    // Down onto its haunches, and up.
    const sinks = { after: 0.17, attack: 0.05, length: 0.18, loud: 0.3 }
    noise(synth, { filter: "lowpass", from: 420, to: 160, ...sinks })
    hoof(synth, 0.4, 0.4)
    hoof(synth, 0.6, 0.48)
    // All of its weight is up there, and its two legs say so.
    const wobble = { rate: 21, depth: 10 }
    const groan = { after: 0.42, attack: 0.5, length: 0.16, loud: 0.24 }
    const way = { from: 72, to: 158, cutoff: 700 }
    tone(synth, { type: "sawtooth", wobble, ...way, ...groan })
    snort(synth, SNORTS_AT, 0.5)
  },
  strike(synth) {
    bleat(synth, 0, vary(330, 0.03), 0.2)
    const rush = { attack: 0.1, hold: 0.03, length: 0.06, loud: 0.34 }
    noise(synth, { filter: "lowpass", from: 500, to: 1500, ...rush })
    // All of it comes down at once, and through the slates.
    const crash = { after: LANDS_AT, length: 0.36, loud: 0.46 }
    noise(synth, { filter: "lowpass", from: 800, to: 110, ...crash })
    tone(synth, { from: 110, to: 34, ...crash })
    for (let i = 0; i < 4; i += 1) {
      const after = LANDS_AT + 0.05 + i * 0.055
      const pitch = vary(880 - i * 110, 0.06)
      bar(synth, { pitch, after, length: 0.06, loud: 0.1 - i * 0.015 })
    }
  },
  rest(synth, { hasRammed }) {
    if (hasRammed) {
      tone(synth, { from: 130, to: 48, length: 0.25, loud: 0.5 })
      bar(synth, { pitch: 233, length: 0.4, loud: 0.3 })
    }
    // Its hind end comes down again, and its horns ring.
    const drops = { after: 0.36, length: 0.14, loud: 0.3 }
    tone(synth, { from: 120, to: 50, ...drops })
    for (let i = 0; i < 4; i += 1) {
      const ring = { after: 0.04 + i * 0.09, length: 0.12 }
      bar(synth, { pitch: i % 2 ? 311 : 349, loud: 0.1 - i * 0.018, ...ring })
    }
    // It pulls three times, and is free.
    for (let i = 0; i < 3; i += 1) {
      const strains = { after: 0.7 + i / 3, attack: 0.1, length: 0.07 }
      const way = { from: 96 + i * 12, to: 132 + i * 16, cutoff: 600 }
      tone(synth, { type: "sawtooth", ...way, ...strains, loud: 0.09 })
    }
  },
  hit(synth) {
    bar(synth, { pitch: vary(233, 0.05), length: 0.14, loud: 0.26 })
  },
}
