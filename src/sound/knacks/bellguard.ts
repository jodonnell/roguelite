import { creak, knock, thump } from "../materials"
import { bell, noise, type Synth, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** A bell with a floor under it: bronze rings, and the stone answers. */
const toll = (synth: Synth, pitch: number, length: number, loud: number) => {
  bell(synth, { pitch, length, loud })
  tone(synth, { from: pitch / 2, to: pitch / 2.1, length: 0.3, loud })
}

/** A hit on a bell that doesn't let itself ring, and only hums. */
const muffled = (synth: Synth, pitch: number) => {
  knock(synth, { pitch: pitch * 1.5, loud: 0.4 })
  tone(synth, {
    from: pitch,
    to: pitch * 1.06,
    attack: 0.03,
    length: 0.5,
    loud: 0.2,
    wobble: { rate: 9, depth: pitch * 0.02 },
  })
}

/** All of it is cast of one piece: he, his sword, and what falls on others. */
export const bellguard: KnackSounds = {
  // The rim meets the floor, and he is in there.
  duck(synth) {
    knock(synth, { pitch: 262, loud: 0.42 })
    bell(synth, { pitch: 294, length: 0.16, loud: 0.13, bent: 0.03 })
  },
  rise(synth) {
    creak(synth, { from: 196, to: 294, attack: 0.05, length: 0.06, loud: 0.34 })
  },
  // A blow on bronze, the weight of it, and then the bell rings over all.
  ring(synth) {
    knock(synth, { pitch: 392, loud: 0.5 })
    bell(synth, { pitch: 294, length: 1, loud: 0.2, bent: 0.006 })
    bell(synth, { pitch: 587, length: 1.4, loud: 0.26, bent: 0.006 })
    bell(synth, { pitch: 880, length: 0.9, loud: 0.13 })
    thump(synth, 98, 0.42, 0.16, 0.2)
  },
  // One more spark of light is in it.
  caught(synth) {
    tone(synth, { from: 1175, to: 1318, length: 0.1, loud: 0.12 })
  },
  // A cracked pot.
  knocked(synth) {
    bell(synth, { pitch: 196, length: 0.3, loud: 0.42, bent: 0.09 })
    noise(synth, { from: 500, length: 0.09, loud: 0.3 })
  },
  bowled(synth) {
    bell(synth, { pitch: 262, length: 0.35, loud: 0.36, bent: 0.03 })
    noise(synth, { from: 700, length: 0.08, loud: 0.3 })
  },
  dong: (synth) => toll(synth, 196, 0.8, 0.36),
  // He gathers it, a step higher each time, and it wants to come down.
  "toll 1": (synth) =>
    bell(synth, { pitch: 587, after: 0.12, length: 0.6, loud: 0.17 }),
  "toll 2": (synth) =>
    bell(synth, { pitch: 698, after: 0.12, length: 0.7, loud: 0.17 }),
  "toll 3": (synth) =>
    bell(synth, { pitch: 880, after: 0.12, length: 0.9, loud: 0.19 }),
  // And down it comes: deeper and longer each time.
  "mighty 1": (synth) => toll(synth, 440, 0.7, 0.24),
  "mighty 2": (synth) => toll(synth, 330, 1, 0.27),
  "mighty 3"(synth) {
    toll(synth, 220, 1.7, 0.3)
    thump(synth, 52, 0.42, 0.3, 0.2)
  },
  // The very blow that he caught, a fifth lower, and with all of the tower under it.
  paid(synth) {
    knock(synth, { pitch: 392, loud: 0.5 })
    toll(synth, 196, 1.8, 0.34)
    bell(synth, { pitch: 294, length: 1.2, loud: 0.16, bent: 0.006 })
    thump(synth, 46, 0.5, 0.34, 0.2)
  },
  rammed(synth) {
    bell(synth, { pitch: vary(233), length: 0.3, loud: 0.3, bent: 0.04 })
    noise(synth, { from: 480, length: 0.09, loud: 0.28 })
  },
  crushed(synth) {
    bell(synth, { pitch: 165, length: 0.6, loud: 0.42, bent: 0.05 })
    noise(synth, { from: 320, length: 0.2, loud: 0.42 })
  },
  broke(synth) {
    bell(synth, { pitch: 392, length: 0.9, loud: 0.3, bent: 0.03 })
    noise(synth, { from: 1100, length: 0.16, loud: 0.34 })
  },
  parried(synth) {
    bell(synth, { pitch: vary(988), length: 0.3, loud: 0.24 })
    noise(synth, { from: 1500, length: 0.04, loud: 0.26 })
  },
  // The more light goes into it, the lower and longer it tolls.
  "tolled 1": (synth) => toll(synth, 330, 0.9, 0.26),
  "tolled 2": (synth) => toll(synth, 262, 1.3, 0.28),
  "tolled 3"(synth) {
    toll(synth, 196, 1.9, 0.3)
    bell(synth, { pitch: 392, length: 1.3, loud: 0.13 })
  },
  // Hot butter: a hiss, and he is off.
  bounced(synth) {
    bell(synth, { pitch: vary(330), length: 0.22, loud: 0.26, bent: 0.03 })
    noise(synth, { from: 2600, to: 4200, length: 0.16, loud: 0.13 })
  },
  skittled(synth) {
    bell(synth, { pitch: vary(294), length: 0.3, loud: 0.3, bent: 0.03 })
    noise(synth, { from: 4600, to: 2200, length: 0.22, loud: 0.17 })
  },
  // The clapper keeps it to itself: dull, and each a step nearer to going off.
  "kept 1": (synth) => muffled(synth, 220),
  "kept 2": (synth) => muffled(synth, 277),
  "kept 3": (synth) => muffled(synth, 330),
  faded(synth) {
    tone(synth, { from: 520, to: 340, length: 0.3, loud: 0.17 })
  },
}
