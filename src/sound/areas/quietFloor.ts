import { breath, creak, flap, flick } from "../materials"
import { noise, tone, vary } from "../synth"
import { type Area, between } from "./area"

/** A library at midnight: shelves creak, a page turns somewhere, and then it holds its breath. */
export const quietFloor: Area = {
  loud: 1.8,
  beds: [
    {
      filter: "lowpass",
      from: 210,
      strays: 0.2,
      q: 0.5,
      loud: 0.05,
      // Now and then there is nothing at all.
      sinks: 0,
      drifts: 6,
      side: 0,
    },
  ],
  apart: [4, 11],
  happenings: [
    {
      often: 4,
      // A shelf under too many books, and it leans back again.
      play(synth) {
        const from = between(95, 150)
        const slow = { attack: between(0.2, 0.45), length: 0.25, loud: 0.07 }
        creak(synth, { from, to: from * 1.12, ...slow })
        if (Math.random() < 0.4) return
        const after = between(0.8, 1.6)
        creak(synth, { from: from * 1.1, to: from, ...slow, after, loud: 0.04 })
      },
    },
    {
      often: 2,
      // Somebody reads, far away.
      play(synth) {
        const page = { attack: 0.16, length: 0.2, loud: 0.045, q: 0.8 }
        noise(synth, { from: vary(1100), to: vary(1900), ...page })
        flick(synth, { pitch: 1700, loud: 0.05, after: between(0.3, 0.4) })
      },
    },
    {
      often: 2,
      // A book falls over against the next.
      play(synth) {
        const from = vary(115, 0.15)
        flap(synth, { pitch: 620, loud: 0.05, length: 0.1 })
        const falls = { after: 0.11, length: 0.14, loud: 0.13 }
        tone(synth, { from, to: from * 0.6, ...falls })
      },
    },
    {
      often: 3,
      // The whole house breathes out.
      play(synth) {
        const from = vary(430, 0.15)
        const long = { attack: 1.2, length: 1.5, loud: 0.05 }
        breath(synth, { from, to: from * 0.55, ...long })
      },
    },
  ],
  // A carpet, on boards that are older.
  ground: {
    sole: 0.45,
    long: 1.5,
    loud: 1.7,
    heel: 1.1,
    gives(synth, weight, fall) {
      if (fall !== null) {
        const from = vary(125 - weight * 30, 0.06)
        const boards = { after: 0.01, length: 0.16, loud: 0.05 + fall * 0.1 }
        tone(synth, { from, to: from * 0.8, ...boards })
      }
      if (Math.random() > (fall === null ? 0.1 : 0.4)) return
      const from = between(120, 175)
      const board = { after: 0.03, attack: 0.05, length: 0.07, loud: 0.05 }
      creak(synth, { from, to: from * 1.15, ...board })
    },
  },
}
