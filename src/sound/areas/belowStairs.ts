import { beats, gulp } from "../materials"
import { bar, noise, type Synth, tone, vary } from "../synth"
import { among, type Area, between } from "./area"

/** A drop falls into a full sink: round, and it bends upwards. */
const drop = (synth: Synth, after: number, loud: number) => {
  const from = vary(640, 0.2)
  gulp(synth, {
    from,
    to: from * 2.1,
    after,
    attack: 0.004,
    length: 0.05,
    loud,
  })
  const ring = { after: after + 0.03, length: 0.12, loud: loud * 0.3 }
  tone(synth, { from: from * 2.4, ...ring })
}

/** Kitchens under the ground: pots simmer, taps drip, and iron ticks as it cools. */
export const belowStairs: Area = {
  loud: 0.72,
  beds: [
    {
      filter: "bandpass",
      from: 430,
      strays: 0.2,
      q: 0.7,
      loud: 0.05,
      sinks: 0.5,
      drifts: 5,
      side: -0.3,
    },
    {
      filter: "bandpass",
      from: 2100,
      strays: 0.15,
      q: 0.6,
      loud: 0.009,
      sinks: 0.3,
      drifts: 3,
      side: 0.4,
    },
  ],
  apart: [1.4, 4.5],
  happenings: [
    {
      often: 4,
      // A pot simmers up, and calms down again.
      play(synth) {
        const count = among(7, 15)
        const seconds = count * 0.17
        for (let i = 0; i < count; i += 1) {
          const swell = Math.sin(((i + 1) / (count + 1)) * Math.PI)
          const from = between(190, 360)
          const shape = { after: between(0, seconds), loud: 0.1 * swell }
          gulp(synth, { from, to: from * 1.7, length: 0.06, ...shape })
        }
      },
    },
    {
      often: 3,
      play(synth) {
        const count = among(1, 3)
        for (let i = 0; i < count; i += 1) drop(synth, i * vary(0.9, 0.3), 0.11)
      },
    },
    {
      often: 2,
      // Iron cools down, and ticks slower and slower.
      play(synth) {
        const pitch = between(880, 1250)
        for (const after of beats(among(4, 7), between(1.6, 2.8), 0.6)) {
          const tick = { length: 0.05, loud: vary(0.05, 0.4) }
          bar(synth, { pitch: vary(pitch, 0.02), after, ...tick })
        }
      },
    },
    {
      often: 1,
      // A lid lifts a little, and trembles.
      play(synth) {
        const pitch = between(560, 740)
        for (const after of beats(among(5, 8), 0.5, 0.8)) {
          const tap = { length: 0.07, loud: vary(0.035, 0.4) }
          bar(synth, { pitch: vary(pitch, 0.015), after, ...tap })
        }
        const steam = { attack: 0.15, length: 0.5, loud: 0.025 }
        noise(synth, { from: 2300, to: 1500, q: 0.8, ...steam })
      },
    },
  ],
  // Flagstones, and some are wet.
  ground: {
    sole: 1.05,
    long: 0.8,
    loud: 0.85,
    heel: 1,
    gives(synth, weight, fall) {
      const from = vary(1750 - weight * 500, 0.1)
      const loud = vary(0.016 + (fall ?? 0) * 0.03, 0.3)
      tone(synth, { from, attack: 0.001, length: 0.022, loud })
      if (Math.random() > 0.18) return
      const wet = { after: 0.012, attack: 0.008, length: 0.06, loud: 0.05 }
      noise(synth, { from: vary(1500, 0.2), to: 620, q: 1.4, ...wet })
    },
  },
}
