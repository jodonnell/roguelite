import { squeak } from "../materials"
import { pitchOf } from "../scale"
import { bell, noise, tone, vary } from "../synth"
import { among, type Area, between } from "./area"

/** In tune with what is played up there. */
const TOWERS = ["G3", "D4", "D3"].map(pitchOf)

const wide = {
  filter: "bandpass",
  strays: 0.3,
  q: 0.45,
  sinks: 0.3,
  drifts: 5,
} as const

/** Out of doors: wide wind from both sides, and the bells of a town far below. */
export const overRoofs: Area = {
  loud: 0.58,
  beds: [
    { ...wide, from: 520, loud: 0.06, side: -0.95 },
    { ...wide, from: 680, loud: 0.05, side: 0.95 },
  ],
  apart: [4, 10],
  happenings: [
    {
      often: 3,
      // Each time another tower, and never more than three strokes.
      play(synth) {
        const pitch = TOWERS[among(0, TOWERS.length - 1)]
        const apart = between(1.9, 2.5)
        const count = among(1, 3)
        for (let i = 0; i < count; i += 1) {
          const loud = vary(0.11, 0.2)
          bell(synth, { pitch, length: 3, loud, after: i * vary(apart, 0.02) })
        }
      },
    },
    {
      often: 3,
      // A gust comes over the ridge.
      play(synth) {
        const from = between(380, 520)
        const comes = { attack: between(1.2, 2), length: 2.2, loud: 0.07 }
        noise(synth, { from, to: from * between(1.5, 2), q: 0.7, ...comes })
      },
    },
    {
      often: 1,
      // A vane turns, and wants oil.
      play(synth) {
        const from = between(470, 600)
        const slow = { attack: 0.14, length: 0.2, loud: 0.022 }
        squeak(synth, { from, to: from * 1.14, ...slow })
        const after = between(0.5, 0.9)
        squeak(synth, { from: from * 1.1, to: from * 0.96, ...slow, after })
      },
    },
  ],
  // Slates: hard and thin, and the next one moves as well.
  ground: {
    sole: 1.45,
    long: 0.65,
    loud: 0.65,
    heel: 0.55,
    gives(synth, weight, fall) {
      const from = vary(1180 - weight * 260, 0.07)
      const many = fall === null ? 2 : 3 + Math.round(fall * 2)
      for (let i = 0; i < many; i += 1) {
        const loud = vary(0.028 + (fall ?? 0) * 0.02, 0.3) / (i + 1)
        const clack = { after: i * vary(0.034, 0.3), attack: 0.001, loud }
        const pitch = from * (1 + i * 0.13)
        tone(synth, { from: pitch, length: 0.04, ...clack })
        tone(synth, { from: pitch * 1.63, length: 0.022, ...clack })
      }
    },
  },
}
