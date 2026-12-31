import { tinkle } from "../glass"
import {
  beats,
  click,
  creak,
  flap,
  flick,
  jingle,
  knock,
  pop,
  thump,
} from "../materials"
import { bar, bell, later, noise, tone, vary } from "../synth"
import type { Sounds } from "./sounds"

/** What is cut loose, gives way or comes down: each lands as what it is made of. */
export const falls: Sounds = {
  "whaleTail cut"(synth) {
    creak(synth, { from: 196, to: 420, attack: 0.05, length: 0.04, loud: 0.4 })
    flap(synth, { pitch: 1100, loud: 0.42, after: 0.09 })
  },
  "whaleTail crash"(synth) {
    thump(synth, 44, 0.62, 0.34, 0.2)
    // Old bones, like a slow xylophone.
    for (const [i, pitch] of [523, 440, 587, 349, 392, 294].entries()) {
      bar(synth, { pitch, after: 0.05 + i * 0.09, length: 0.13, loud: 0.26 })
    }
  },
  "cheese cut"(synth) {
    knock(synth, { pitch: 330, loud: 0.5 })
    creak(synth, { from: 175, to: 131, after: 0.06, length: 0.2, loud: 0.42 })
  },
  "cheese crash"(synth) {
    thump(synth, 58, 0.62, 0.24, 0.2)
    noise(synth, { filter: "lowpass", from: 800, length: 0.2, loud: 0.5 })
    knock(synth, { pitch: 220, loud: 0.3, after: 0.12 })
  },
  "boards breaks"(synth) {
    for (const [i, after] of [0, 0.03, 0.09].entries()) {
      knock(synth, { pitch: 380 - i * 70, loud: 0.42, after })
    }
    for (const after of beats(7, 0.4, 0.7)) {
      flick(synth, { pitch: vary(1500, 0.2), loud: 0.24, after: 0.12 + after })
    }
  },
  "chandelier crash"(synth) {
    thump(synth, 62, 0.5, 0.2, 0.5)
    // All the glass there is.
    tinkle(synth, 13, 0.12)
    for (const after of [0, 0.05, 0.13, 0.24]) {
      const pitch = vary(1100, 0.3)
      bell(synth, { pitch, after, length: 0.35, loud: 0.17, bent: 0.07 })
    }
  },
  "pennyJam loose"(synth) {
    click(synth, { pitch: 620, loud: 0.42 })
    jingle(later(synth, 0.05), 4, 0.13)
  },
  "pennyJam rattle"(synth) {
    for (const after of [0, 0.06, 0.13]) {
      bar(synth, { pitch: vary(740, 0.05), after, length: 0.05, loud: 0.3 })
    }
  },
  "pennyJam crash"(synth) {
    // A slide of pennies, inside of china.
    jingle(synth, 14, 0.17, 0.035)
    for (const after of [0, 0.1, 0.24]) {
      const pitch = vary(880, 0.15)
      bell(synth, { pitch, after, length: 0.2, loud: 0.2, bent: 0.06 })
    }
  },
  "honeyPlug cracks": (synth) =>
    knock(synth, { pitch: 460, loud: 0.42, length: 0.05 }),
  "honeyPlug runs"(synth) {
    for (const [i, after] of [0, 0.17, 0.38].entries()) {
      const from = 175 - i * 22
      const drop = { after, attack: 0.06, length: 0.14, loud: 0.42 }
      tone(synth, { from, to: from * 1.6, ...drop })
    }
  },
  "waxLid cracks"(synth) {
    knock(synth, { pitch: 620, loud: 0.34, length: 0.04 })
    flick(synth, { pitch: 1300, loud: 0.34, after: 0.04 })
  },
  "waxLid breaks"(synth) {
    for (const after of beats(5, 0.15)) {
      knock(synth, { pitch: vary(560, 0.2), loud: 0.34, after, length: 0.05 })
    }
    thump(synth, 118, 0.34, 0.12, 0.2)
  },
  "mouseTrap crash"(synth) {
    knock(synth, { pitch: 260, loud: 0.76, length: 0.09 })
    thump(synth, 60, 0.62, 0.2, 0.6)
    bar(synth, { pitch: 415, after: 0.02, length: 0.3, loud: 0.26 })
  },
  "saw crash"(synth) {
    thump(synth, 66, 0.62, 0.22, 0.3)
    // And all the crockery.
    for (const after of beats(9, 0.5, 0.8)) {
      const pitch = vary(1000, 0.3)
      bell(synth, { pitch, after, length: 0.16, loud: 0.17, bent: 0.07 })
    }
  },
  "readingPile wobbles": (synth) =>
    creak(synth, { from: 196, to: 262, attack: 0.16, length: 0.14, loud: 0.5 }),
  "readingPile slams"(synth) {
    for (const [i, after] of beats(5, 0.52, 1.3).entries()) {
      thump(later(synth, after), 105 - i * 11, 0.42 + i * 0.04, 0.12, 0.2)
      flap(synth, { pitch: 900 - i * 90, loud: 0.26, after })
    }
  },
  "wallMap taken"(synth) {
    click(synth, { pitch: 780, loud: 0.3 })
    noise(synth, {
      from: 900,
      to: 2100,
      attack: 0.12,
      length: 0.14,
      loud: 0.42,
    })
  },
  "stormJar chimes"(synth) {
    bell(synth, { pitch: vary(988, 0.02), length: 0.5, loud: 0.26 })
  },
  "stormJar thunder"(synth) {
    // Thunder, in a bucket.
    const roll = { filter: "lowpass", from: 620, to: 130 } as const
    noise(synth, { ...roll, attack: 0.02, length: 0.5, loud: 0.62 })
    noise(synth, {
      ...roll,
      after: 0.22,
      attack: 0.08,
      length: 0.5,
      loud: 0.42,
    })
    bar(synth, { pitch: 175, length: 0.4, loud: 0.26 })
  },
  "stormJar clears"(synth) {
    // One bird.
    for (const [i, from] of [1175, 1397, 1175].entries()) {
      const chirp = { after: i * 0.11, attack: 0.01, length: 0.07, loud: 0.17 }
      tone(synth, { from, to: from * 1.2, ...chirp })
    }
  },
  "bubble pops": (synth) => pop(synth, { pitch: vary(440, 0.2), loud: 0.34 }),
}
