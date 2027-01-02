import { creak, flap, knock } from "../materials"
import { noise, tone, vary } from "../synth"
import { among, type Area, between } from "./area"

/** An attic full of cloth: the wind is in the beams, and never quite outside. */
export const underRoof: Area = {
  loud: 1.5,
  beds: [
    {
      filter: "bandpass",
      from: 270,
      strays: 0.35,
      q: 3.2,
      loud: 0.075,
      sinks: 0.15,
      drifts: 3.5,
      side: -0.5,
    },
    {
      filter: "bandpass",
      from: 640,
      strays: 0.25,
      q: 9,
      loud: 0.05,
      sinks: 0,
      drifts: 2.6,
      side: 0.55,
    },
  ],
  apart: [2.5, 7.5],
  happenings: [
    {
      often: 3,
      // It gets in under a tile, rises, and lets go.
      play(synth) {
        const from = between(260, 360)
        const to = from * between(1.7, 2.2)
        const comes = { attack: between(0.9, 1.5), length: 0.9, loud: 0.06 }
        noise(synth, { from, to, q: 4, ...comes })
        const after = comes.attack * 0.8
        const goes = { after, attack: 0.5, length: 1.7, loud: 0.05 }
        noise(synth, { from: to, to: from * 0.9, q: 4, ...goes })
      },
    },
    {
      often: 3,
      // A sheet on a line
      play(synth) {
        let after = 0
        const count = among(2, 5)
        for (let i = 0; i < count; i += 1) {
          const loud = vary(0.085, 0.4)
          flap(synth, { pitch: 430, loud, after, length: between(0.1, 0.2) })
          after += between(0.16, 0.42)
        }
      },
    },
    {
      often: 2,
      // A beam as long as the house
      play(synth) {
        const from = between(68, 92)
        const long = { attack: between(0.4, 0.8), length: 0.35, loud: 0.085 }
        creak(synth, { from, to: from * 1.2, ...long })
      },
    },
    {
      often: 1,
      // Something on a nail knocks against the wood.
      play(synth) {
        const pitch = between(290, 380)
        for (const [i, after] of [0, between(0.3, 0.5)].entries()) {
          knock(synth, { pitch, loud: 0.05 / (i + 1), after })
        }
      },
    },
  ],
  // A quilt, and nothing but a board between it and the room below.
  ground: {
    sole: 0.62,
    long: 1.2,
    loud: 0.9,
    heel: 0.7,
    gives(synth, weight, fall) {
      const from = vary(235 - weight * 55, 0.05)
      const deep = fall ?? 0
      const hollow = { length: 0.07 + deep * 0.08, loud: 0.095 + deep * 0.08 }
      tone(synth, { from, to: from * 0.82, attack: 0.003, ...hollow })
      tone(synth, { from: from * 2.4, length: 0.03, loud: hollow.loud * 0.3 })
      if (fall === null || fall < 0.4) return
      flap(synth, { pitch: 520, loud: 0.05 * fall, after: 0.05, length: 0.14 })
    },
  },
}
