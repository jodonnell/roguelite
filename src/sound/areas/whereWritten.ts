import { flick, gulp } from "../materials"
import { noise, type Synth, tone, vary } from "../synth"
import { among, type Area, between } from "./area"

/** Paper that is bent: some dry little edges, none like the next. */
const crinkle = (
  synth: Synth,
  edges: number,
  seconds: number,
  loud: number,
) => {
  for (let i = 0; i < edges; i += 1) {
    const after = between(0, seconds)
    flick(synth, { pitch: between(1300, 2500), loud: vary(loud, 0.5), after })
  }
}

/** The inside of a book: a pen that writes, ink that drips, and paper all around. */
export const whereWritten: Area = {
  loud: 1.1,
  beds: [
    {
      filter: "bandpass",
      from: 1250,
      strays: 0.2,
      q: 0.4,
      loud: 0.009,
      sinks: 0.1,
      drifts: 4,
      side: 0,
    },
  ],
  apart: [2.2, 6.5],
  happenings: [
    {
      often: 4,
      // A word or two, and a dot.
      play(synth) {
        let after = 0
        const strokes = among(5, 12)
        for (let i = 0; i < strokes; i += 1) {
          const length = between(0.04, 0.1)
          const isUp = i % 2 === 0
          const from = vary(isUp ? 1900 : 2500, 0.12)
          const stroke = { after, attack: 0.025, length, loud: vary(0.04, 0.4) }
          noise(synth, { from, to: isUp ? 2500 : 1800, q: 2.2, ...stroke })
          after += length + between(0.03, 0.07)
          if (Math.random() < 0.16) after += 0.22
        }
        const dot = { after: after + 0.12, attack: 0.001, length: 0.025 }
        tone(synth, { from: 720, to: 480, loud: 0.05, ...dot })
      },
    },
    {
      often: 3,
      // Ink runs together, and falls. It is thicker than water.
      play(synth) {
        const count = among(1, 2)
        for (let i = 0; i < count; i += 1) {
          const from = vary(420, 0.15)
          const after = i * between(0.7, 1.3)
          gulp(synth, { from, to: from * 0.55, after, length: 0.1, loud: 0.12 })
        }
      },
    },
    {
      often: 2,
      // A large page is turned over.
      play(synth) {
        const turns = { attack: 0.3, length: 0.35, loud: 0.05, q: 0.7 }
        noise(synth, { from: vary(900), to: vary(1900), ...turns })
        crinkle(synth, 5, 0.5, 0.03)
      },
    },
    {
      often: 1,
      // The nib is wiped off on the glass.
      play(synth) {
        for (const after of [0, between(0.16, 0.24)]) {
          const from = vary(1568, 0.01)
          tone(synth, { from, after, attack: 0.002, length: 0.16, loud: 0.022 })
        }
      },
    },
  ],
  // Nothing below the paper rings, and nothing echoes in it.
  ground: {
    sole: 1.9,
    long: 0.55,
    loud: 0.75,
    heel: 0.3,
    gives(synth, _, fall) {
      if (fall === null) crinkle(synth, 2, 0.04, 0.05)
      else crinkle(synth, 5 + Math.round(fall * 5), 0.07 + fall * 0.1, 0.06)
    },
  },
}
