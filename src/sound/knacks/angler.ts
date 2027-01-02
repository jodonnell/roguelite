import { creak, gulp, thump } from "../materials"
import { bar, later, noise, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

export const angler: KnackSounds = {
  // Something is whisked off its feet.
  scoop(synth) {
    noise(synth, { from: 500, to: 1700, length: 0.16, loud: 0.26, q: 1.2 })
    tone(synth, { from: 240, to: 660, length: 0.18, loud: 0.22 })
    bar(later(synth, 0.1), { pitch: vary(420, 0.03), length: 0.2, loud: 0.2 })
  },
  // The float falls into the water.
  cast(synth) {
    tone(synth, { from: 420, to: 900, length: 0.07, loud: 0.12 })
    noise(synth, { from: 1500, to: 900, length: 0.12, loud: 0.1, q: 0.8 })
  },
  // Up it comes, and it drips.
  bite(synth) {
    noise(synth, { from: 500, to: 2600, length: 0.24, loud: 0.3, q: 0.8 })
    tone(synth, { from: 200, to: 720, length: 0.2, loud: 0.24 })
    for (const after of [0.16, 0.23, 0.31]) {
      const from = vary(800, 0.2)
      const drop = { from, to: from * 1.8, length: 0.05, loud: 0.08 }
      tone(later(synth, after), drop)
    }
  },
  // The hull leans back, and so do all the boards in it.
  heave: (synth) =>
    creak(synth, {
      from: 130,
      to: 205,
      attack: 0.03,
      length: 0.06,
      loud: 0.34,
    }),
  // The fuller the boat, the lower and longer is the rush of it.
  throw(synth, force) {
    const low = 1 - force * 0.7
    const length = 0.16 + force * 0.3
    const rush = { from: 420 * low, to: 1600 * low, q: 1 }
    noise(synth, { ...rush, length, loud: 0.26 + force * 0.3 })
    tone(synth, { from: 190 * low, to: 430 * low, length, loud: 0.2 })
  },
  hop: (synth) =>
    tone(synth, { from: 180, to: 420, length: 0.1, loud: 0.2, attack: 0.002 }),
  // A splash, though there is no water anywhere near.
  crash(synth, force) {
    const length = 0.14 + force * 0.34
    thump(synth, vary(78 - force * 42), 0.3 + force * 0.55, length)
    const wet = { from: 1300 - force * 400, to: 420 - force * 200, q: 0.7 }
    noise(synth, { ...wet, length: length * 1.3, loud: 0.2 + force * 0.32 })
    // What was in it comes down after it.
    const drops = Math.round(force * 5)
    for (let i = 0; i < drops; i += 1) {
      const after = length + i * 0.055
      gulp(synth, { from: vary(520, 0.3), to: 900, after, loud: 0.1 })
    }
  },
  // It has had enough, and hops off.
  slip(synth) {
    tone(synth, { from: 620, to: 260, length: 0.2, loud: 0.16 })
    noise(synth, { from: 2400, to: 1200, length: 0.06, loud: 0.2, q: 1.2 })
  },
  // Something on the boat has taken it.
  shield(synth) {
    bar(synth, { pitch: vary(310, 0.03), length: 0.3, loud: 0.3 })
    noise(synth, { from: 1600, to: 500, length: 0.16, loud: 0.3, q: 0.9 })
  },
  // A gulp, or a clonk, and it is still there.
  holds(synth) {
    bar(synth, { pitch: vary(240, 0.03), length: 0.34, loud: 0.34 })
    tone(later(synth, 0.06), { from: 300, to: 130, length: 0.12, loud: 0.24 })
  },
  // And it goes straight back at whoever did that.
  answer(synth) {
    noise(later(synth, 0.05), {
      from: 700,
      to: 2400,
      length: 0.14,
      loud: 0.26,
      q: 1.1,
    })
    bar(later(synth, 0.05), { pitch: vary(620, 0.03), length: 0.22, loud: 0.2 })
  },
  drop: (synth) => tone(synth, { from: 900, to: 300, length: 0.2, loud: 0.14 }),
  // Under, and all sounds go with it.
  dive(synth) {
    noise(synth, { from: 1300, to: 260, length: 0.3, loud: 0.3, q: 0.7 })
    tone(later(synth, 0.05), { from: 260, to: 90, length: 0.25, loud: 0.26 })
  },
  surface(synth) {
    noise(synth, { from: 300, to: 3000, length: 0.3, loud: 0.38, q: 0.7 })
    tone(synth, { from: 110, to: 520, length: 0.2, loud: 0.26 })
  },
  // Heels on a hull, and there is less and less patience in them.
  kick(synth, force) {
    for (const after of [0, 0.09]) {
      const knock = { from: 300 + 160 * force, to: 130, length: 0.07 }
      tone(later(synth, after), {
        type: "triangle",
        ...knock,
        attack: 0.002,
        loud: 0.14 + 0.16 * force,
      })
    }
  },
  // One goes under the others: three knocks, going down.
  turn(synth) {
    for (const [i, pitch] of [620, 520, 390].entries()) {
      bar(later(synth, i * 0.05), { pitch, length: 0.12, loud: 0.16 })
    }
  },
}
