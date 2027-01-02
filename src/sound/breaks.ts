import type { FoeName } from "@/src/sim/foes"
import { madeOf, type Matter } from "@/src/sim/foes/madeOf"
import { tinkle } from "./glass"
import { sized } from "./hits"
import {
  beats,
  boing,
  breath,
  creak,
  flap,
  flick,
  gulp,
  knock,
} from "./materials"
import {
  bar,
  bell,
  later,
  noise,
  softer,
  type Synth,
  tone,
  vary,
} from "./synth"

/*
 * How a foe breaks, by what it is made of. It goes with what is seen in
 * `src/draw/foes/breaks/`: first it gives way, and a moment later its pieces land.
 */
const BREAKS: Readonly<Record<Matter, (synth: Synth) => void>> = {
  bell(synth) {
    // It cracks, and rings once more, but no longer in tune.
    noise(synth, { from: 2600, q: 0.7, attack: 0.001, length: 0.04, loud: 0.3 })
    const pitch = vary(523, 0.03)
    bell(synth, { pitch, after: 0.02, length: 0.6, loud: 0.12 })
    bell(synth, { pitch: pitch * 0.93, after: 0.17, length: 0.8, loud: 0.13 })
    // The halves rock on the floor.
    for (const after of [0.5, 0.62, 0.71, 0.78]) {
      const loud = 0.17 - after * 0.14
      bar(synth, { pitch: vary(700, 0.06), after, length: 0.12, loud })
    }
  },
  cloth(synth) {
    noise(synth, { from: 2100, to: 700, q: 2, length: 0.14, loud: 0.2 })
    breath(synth, { from: 900, to: 240, after: 0.08, length: 0.4, loud: 0.16 })
    flap(synth, { pitch: 380, after: 0.42, length: 0.14, loud: 0.24 })
  },
  crust(synth) {
    for (const after of beats(9, 0.34, 0.6)) {
      const crunch = { from: vary(1300, 0.4), q: 1.2, attack: 0.001 }
      noise(synth, { ...crunch, after, length: 0.03, loud: 0.24 - after * 0.4 })
    }
    knock(synth, { pitch: 210, after: 0.3, loud: 0.12 })
  },
  ghost(synth) {
    const away = { after: 0.03, attack: 0.12, length: 0.6 }
    noise(synth, { from: 500, to: 2400, q: 3, loud: 0.1, ...away })
    const wobble = { rate: 6, depth: 14 }
    tone(synth, { from: 392, to: 784, wobble, loud: 0.08, ...away })
  },
  glass(synth) {
    tinkle(synth, 7, 0.08)
    tinkle(later(synth, 0.36), 4, 0.05)
  },
  ink(synth) {
    tinkle(synth, 4, 0.08)
    noise(synth, { from: 700, to: 260, after: 0.16, length: 0.24, loud: 0.26 })
    for (const [i, after] of [0.28, 0.42, 0.53].entries()) {
      gulp(synth, { from: 300 + i * 70, to: 170, after, loud: 0.13 })
    }
  },
  metal(synth) {
    bar(synth, { pitch: vary(311, 0.05), length: 0.5, loud: 0.2 })
    // Something round rolls on, and falls over faster and faster.
    for (const after of beats(11, 0.62, 1.8)) {
      const pitch = vary(720 + after * 160, 0.03)
      const loud = 0.12 - after * 0.14
      bar(synth, { pitch, after: 0.34 + after, length: 0.09, loud })
    }
  },
  paper(synth) {
    noise(synth, { from: 3000, to: 1200, q: 1.1, length: 0.11, loud: 0.24 })
    for (const after of beats(9, 0.75, 0.8)) {
      const pitch = 2300 - after * 900
      flick(synth, { pitch, after: 0.1 + after, loud: 0.2 - after * 0.17 })
    }
  },
  rag(synth) {
    // It rips, and comes down in a heap.
    for (const after of beats(5, 0.13)) {
      const rip = { from: 1300 + after * 7000, q: 1.8, length: 0.03 }
      noise(synth, { ...rip, after, loud: 0.22 })
    }
    flap(synth, { pitch: 520, after: 0.18, length: 0.12, loud: 0.3 })
    flap(synth, { pitch: 340, after: 0.4, length: 0.14, loud: 0.2 })
  },
  rubber(synth) {
    // Off it goes, each hop lower and sooner than the last.
    for (const [i, after] of [0, 0.24, 0.41, 0.52].entries()) {
      const loud = 0.26 - i * 0.055
      boing(synth, { from: 200 - i * 14, to: 150, after, length: 0.12, loud })
    }
  },
  shell(synth) {
    knock(synth, { pitch: 620, loud: 0.3, length: 0.04 })
    for (const after of beats(7, 0.2, 0.7)) {
      const bit = { from: vary(2700, 0.25), q: 2, attack: 0.001 }
      noise(synth, { ...bit, after, length: 0.02, loud: 0.3 - after * 0.7 })
    }
    // And what was in it.
    gulp(synth, { from: 330, to: 120, after: 0.14, length: 0.12, loud: 0.3 })
  },
  stone(synth) {
    noise(synth, {
      filter: "lowpass",
      from: 640,
      to: 160,
      length: 0.4,
      loud: 0.36,
    })
    for (const after of beats(6, 0.44, 0.7)) {
      const pitch = vary(150, 0.3)
      knock(synth, { pitch, after: 0.12 + after, loud: 0.24 - after * 0.3 })
    }
  },
  wax(synth) {
    gulp(synth, { from: 210, to: 84, length: 0.34, loud: 0.26 })
    // It is out.
    noise(synth, {
      from: 3400,
      to: 1500,
      after: 0.05,
      length: 0.34,
      loud: 0.09,
    })
    for (const [i, after] of [0.3, 0.45, 0.57, 0.66].entries()) {
      const from = vary(420 - i * 45, 0.06)
      gulp(synth, { from, to: from * 1.6, after, length: 0.05, loud: 0.1 })
    }
  },
  wood(synth) {
    creak(synth, { from: 300, to: 620, attack: 0.05, length: 0.06, loud: 0.24 })
    noise(synth, { from: 1900, q: 0.7, after: 0.07, length: 0.04, loud: 0.34 })
    for (const after of beats(6, 0.42, 0.7)) {
      const pitch = vary(430, 0.25)
      knock(synth, { pitch, after: 0.22 + after, loud: 0.17 - after * 0.24 })
    }
  },
}

/** A foe that has a last word of its own is heard over this. */
const UNDER_ITS_OWN = 1.4
const LOUD = 2.4

export const breakDown = (synth: Synth, kind: FoeName, hasOwn: boolean) =>
  BREAKS[madeOf(kind)](
    softer(sized(synth, kind), hasOwn ? UNDER_ITS_OWN : LOUD),
  )
