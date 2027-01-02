import { FLATTENS, STRETCHES, UNLATCHES } from "@/src/sim/foes/inglecrook"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, breath, click, creak, gulp, knock, thump } from "../materials"
import { bar, noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** Seconds for each step of the rules, and when its latch clicks. */
const STEP = 1 / STEPS_PER_SECOND
const LATCH = UNLATCHES * STEP

/** An old iron stove: it blows itself empty, creaks as it stretches, and breathes in. */
export const inglecrook: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 4 !== 2) return
    for (const after of beats(3, 0.3)) {
      gulp(synth, { from: 150, to: 260, after, loud: 0.07 })
    }
  },
  windup(synth) {
    // Its lid jumps, and all that is in it goes out through its pipe.
    bar(synth, { pitch: 392, length: 0.1, loud: 0.26 })
    const out = { after: FLATTENS * STEP, attack: 0.07, length: 0.38 }
    breath(synth, { from: 980, to: 190, loud: 0.42, ...out })
    tone(synth, { type: "triangle", from: 196, to: 82, loud: 0.2, ...out })
    // Iron that is stretched, and a lid that rattles faster and faster on it.
    const up = { after: STRETCHES * STEP, attack: 0.12, length: 0.3 }
    creak(synth, { from: 110, to: 390, loud: 0.5, ...up })
    for (const after of beats(8, LATCH - 0.72, 1.6)) {
      click(synth, { pitch: vary(720, 0.08), loud: 0.14, after: after + 0.72 })
    }
    // The latch, lower than the bell of a Pewter: it always opens so long after that.
    click(synth, { pitch: 1180, loud: 0.34, after: LATCH })
    bar(synth, { pitch: 587, length: 0.12, loud: 0.3, after: LATCH })
  },
  strike(synth) {
    thump(synth, 66, 0.55, 0.24)
    bar(synth, { pitch: 165, length: 0.3, loud: 0.3 })
    // One long breath in, with a hum of the pipe in it, and gulps all the way.
    noise(synth, {
      from: 300,
      to: 1250,
      q: 1.5,
      attack: 0.35,
      length: 1.6,
      loud: 0.4,
    })
    const wobble = { rate: 7, depth: 7 }
    tone(synth, {
      type: "triangle",
      from: 98,
      to: 165,
      attack: 0.3,
      length: 1.6,
      loud: 0.24,
      wobble,
    })
    for (let i = 1; i <= 6; i += 1) {
      const from = 110 + i * 9
      gulp(synth, { from, to: from * 1.7, after: i * 0.29, loud: 0.13 })
    }
  },
  rest(synth) {
    knock(synth, { pitch: 210, loud: 0.3 })
    // It is out of breath.
    for (const [i, after] of [0.08, 0.5].entries()) {
      const loud = 0.24 - i * 0.07
      breath(synth, { from: 700, to: 260, after, length: 0.24, loud })
    }
  },
  hit(synth) {
    bar(synth, { pitch: vary(196, 0.04), length: 0.22, loud: 0.42 })
    noise(synth, { from: 1100, q: 0.8, length: 0.04, loud: 0.24 })
  },
  fell(synth) {
    thump(synth, 62, 0.4, 0.25)
    // Its pipe comes down in pieces, and then a last sigh.
    for (const [i, after] of [0.16, 0.3, 0.39].entries()) {
      bar(synth, { pitch: 294 - i * 40, after, length: 0.16, loud: 0.2 })
    }
    breath(synth, { from: 620, to: 180, after: 0.34, length: 0.4, loud: 0.2 })
  },
  antics: {
    slammed(synth) {
      thump(synth, 92, 0.6, 0.18)
      bar(synth, { pitch: 247, length: 0.5, loud: 0.42 })
      for (const after of [0.42, 0.75, 1.1]) {
        noise(synth, { from: 520, to: 260, after, length: 0.13, loud: 0.24 })
      }
    },
    choked(synth) {
      gulp(synth, { from: 190, to: 620, length: 0.12, loud: 0.42 })
      for (const after of [0.3, 0.5, 0.82]) {
        noise(synth, { from: 640, to: 240, after, length: 0.12, loud: 0.3 })
        tone(synth, { from: 140, to: 90, after, length: 0.1, loud: 0.2 })
      }
    },
  },
}
