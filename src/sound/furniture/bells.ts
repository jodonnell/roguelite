import {
  beats,
  boing,
  click,
  creak,
  flap,
  jingle,
  knock,
  mumble,
  thump,
} from "../materials"
import { pitchOf } from "../scale"
import {
  bar,
  bell,
  later,
  noise,
  softer,
  type Synth,
  tone,
  vary,
} from "../synth"
import type { Sounds } from "./sounds"

const ring =
  (note: string, length: number, bent = 0.006) =>
  (synth: Synth) =>
    bell(synth, { pitch: pitchOf(note), length, loud: 0.22, bent })

/** What hangs and rings, or would, if it weren't a ham. */
export const bells: Sounds = {
  "deskBell rings": (synth) => {
    // A palm comes down on it, and on the desk.
    knock(synth, { pitch: 330, loud: 0.34 })
    ring("A5", 0.5)(synth)
  },
  /** A loose board. In this room it is the loudest thing there is. */
  "creaker creaks"(synth) {
    creak(synth, { from: vary(150, 0.06), to: 236, length: 0.16, loud: 0.3 })
    knock(synth, { pitch: 210, after: 0.14, loud: 0.16 })
  },
  "supperBell rings": (synth) => {
    // Shaken by its handle, and in earnest.
    for (const after of [0, 0.13, 0.26, 0.39]) {
      ring("D5", 0.6)(softer(later(synth, after), 0.7))
    }
  },
  "weddingBells rings"(synth) {
    ring("F5", 1.3)(synth)
    ring("A5", 1.3)(later(synth, 0.17))
  },
  "windChime rings"(synth) {
    for (const [i, note] of ["D6", "A5", "C6", "F5"].entries()) {
      bar(synth, {
        pitch: pitchOf(note),
        after: i * 0.07,
        length: 0.4,
        loud: 0.17,
      })
    }
  },
  "ham rings"(synth) {
    noise(synth, { filter: "lowpass", from: 900, length: 0.08, loud: 0.62 })
    tone(synth, { from: 190, to: 110, length: 0.12, loud: 0.42 })
  },
  "pan rings"(synth) {
    bar(synth, { pitch: 330, length: 0.8, loud: 0.28 })
    bar(synth, { pitch: 494, length: 0.5, loud: 0.2 })
  },
  "pocketWatch rings"(synth) {
    for (const [i, after] of beats(5, 0.5).entries()) {
      bar(synth, { pitch: i % 2 ? 880 : 1046, after, length: 0.05, loud: 0.3 })
    }
  },
  // It ticks slower and slower, and then it doesn't.
  "pocketWatch stops"(synth) {
    for (const [i, after] of [0, 0.09, 0.22, 0.42].entries()) {
      bar(synth, { pitch: 784 - i * 130, after, length: 0.07, loud: 0.32 })
    }
    ring("D4", 1)(later(synth, 0.55))
  },
  // The two are half a tone apart, and proud of it.
  "twinBells ringsLow": ring("E4", 1.5, 0.004),
  "twinBells ringsHigh": ring("F4", 1.5, 0.004),
  "twinBells stops"(synth) {
    noise(synth, { filter: "lowpass", from: 520, length: 0.1, loud: 0.72 })
    bar(synth, { pitch: 330, length: 0.06, loud: 0.2 })
  },
  "doorstop ring": ring("F5", 1, 0.03),
  /** A sleepy dog. */
  "doorstop huff"(synth) {
    for (const after of [0, 0.17]) {
      noise(synth, {
        from: 620,
        to: 330,
        after,
        attack: 0.03,
        length: 0.09,
        loud: 0.5,
      })
    }
  },
  "foesBell clonks"(synth) {
    bell(synth, { pitch: 196, length: 0.2, loud: 0.5, bent: 0.08 })
    knock(synth, { pitch: 175, loud: 0.34 })
  },
  "foesBell rings": (synth) =>
    bell(synth, { pitch: pitchOf("D3"), length: 2.6, loud: 0.62, bent: 0.012 }),
  /** Old cloth that thinks better of it. */
  "awning throws"(synth) {
    boing(synth, { from: 120, to: 420, loud: 0.4 })
    flap(synth, { pitch: 420, loud: 0.3 })
  },
  /** A pulley runs, and a whole line of wet linen comes down. */
  "washLine slack"(synth) {
    for (const after of beats(6, 0.28)) {
      click(synth, { pitch: 980, after, loud: 0.2 })
    }
    flap(synth, { pitch: 360, after: 0.2, length: 0.2, loud: 0.34 })
  },
  "washLine taut": (synth) =>
    creak(synth, { from: 320, to: 540, loud: 0.16, length: 0.2 }),
  "washBasket takes"(synth) {
    creak(synth, { from: 180, to: 240, length: 0.3, loud: 0.3 })
    flap(synth, { pitch: 1300, loud: 0.3 })
  },
  /** Small, and from far up: somebody at home has seen that the rope is tight. */
  "washBasket rings"(synth) {
    ring("G5", 0.9, 0.004)(synth)
    ring("D6", 0.5, 0.004)(softer(later(synth, 0.09), 0.5))
  },
  "washBasket lets"(synth) {
    creak(synth, { from: 240, to: 170, length: 0.22, loud: 0.5 })
  },
  /** The rope runs out, and it bumps on the floor. */
  "washBasket drops"(synth) {
    bell(synth, { pitch: pitchOf("Ab4"), length: 0.25, loud: 0.3, bent: 0.06 })
    knock(later(synth, 0.05), { pitch: 140, loud: 0.5 })
    creak(synth, { from: 320, to: 130, length: 0.25, loud: 0.3 })
  },
  "washBasket hoists"(synth) {
    for (const [i, note] of ["G4", "B4", "D5", "G5"].entries()) {
      ring(note, 1.4, 0.004)(softer(later(synth, i * 0.13), 0.9))
    }
    for (const after of beats(9, 1.3)) {
      creak(later(synth, after), { from: 190, to: 250, length: 0.1, loud: 0.2 })
    }
  },
  "drum booms"(synth) {
    tone(synth, { from: 130, to: 62, attack: 0.003, length: 0.42, loud: 0.76 })
    for (const after of beats(7, 0.2)) {
      noise(synth, { from: 1500, after, length: 0.03, loud: 0.2 })
    }
  },
  "drum taps"(synth) {
    tone(synth, { from: 220, to: 147, length: 0.09, loud: 0.42 })
    noise(synth, { from: 1500, length: 0.05, loud: 0.17 })
  },
  "towerClock ticks": (synth) => knock(synth, { pitch: 392, loud: 0.5 }),
  "towerClock strikes"(synth) {
    bell(synth, { pitch: 98, length: 2.6, loud: 0.62, bent: 0.008 })
    // And its weights run down on their chains.
    for (const after of beats(9, 0.6)) {
      bar(synth, { pitch: 620, after: 0.3 + after, length: 0.03, loud: 0.12 })
    }
  },
  "chime rings": ring("D5", 1.1, 0.003),
  /** Half a tone off, and it knows. */
  "chime sours"(synth) {
    ring("Eb5", 0.6, 0.02)(synth)
    ring("D5", 0.5, 0.02)(synth)
  },
  "thrownBell flies"(synth) {
    // It whistles as it comes down.
    const fall = { after: 0.4, attack: 0.1, hold: 0.1, length: 0.25 }
    tone(synth, { from: 880, to: 262, loud: 0.2, ...fall })
  },
  "thrownBell lands"(synth) {
    bell(synth, { pitch: 147, length: 2, loud: 0.55, bent: 0.03 })
    thump(synth, 70, 0.5)
  },
  "echoBell rung": ring("A5", 0.5),
  /** It gulps: its answer is gone. */
  "echoBell hushed"(synth) {
    ring("A5", 0.12)(synth)
    knock(synth, { pitch: 520, loud: 0.3, after: 0.04 })
  },
  "echoBell answers"(synth) {
    bell(synth, { pitch: 587, length: 1.4, loud: 0.45, bent: 0.018 })
  },
  "echoBell leaves": ring("D5", 0.4),
  /** Something heavy, and then all the small change in it. */
  "purseBell rings"(synth) {
    bell(synth, { pitch: 196, length: 2.2, loud: 0.42, bent: 0.012 })
    bell(synth, { pitch: 294, length: 1.6, loud: 0.2, after: 0.06, bent: 0.02 })
    jingle(synth, 14, 0.13, 0.05)
  },
  "purseBell clinks": (synth) => jingle(synth, 4, 0.12, 0.05),
  "ownHouse rung"(synth) {
    ring("D5", 0.9)(synth)
    ring("F5", 0.9)(later(synth, 0.17))
  },
  "ownHouse sent"(synth) {
    flap(synth, { pitch: 1100, loud: 0.34 })
    knock(synth, { pitch: 262, loud: 0.34, after: 0.1 })
  },
  "sleepyDrum grunts"(synth) {
    mumble(synth, { pitch: 105, syllables: 2, loud: 0.34, cutoff: 700 })
  },
  "sleepyDrum beats"(synth) {
    tone(synth, { from: 175, to: 98, attack: 0.003, length: 0.24, loud: 0.62 })
    noise(synth, { from: 900, length: 0.05, loud: 0.17 })
  },
  "sleepyDrum yawns"(synth) {
    const yawn = { attack: 0.24, length: 0.5, loud: 0.3, cutoff: 800 }
    tone(synth, { type: "sawtooth", from: 196, to: 98, ...yawn })
    noise(synth, { from: 520, to: 1100, attack: 0.3, length: 0.4, loud: 0.17 })
  },
  "cannon loaded": (synth) =>
    click(synth, { pitch: 294, loud: 0.42, length: 0.07 }),
  "cannon fires"(synth) {
    thump(synth, 46, 0.76, 0.42, 0.3)
    noise(synth, {
      filter: "lowpass",
      from: 1100,
      to: 160,
      length: 0.4,
      loud: 0.62,
    })
  },
  "cannon carries"(synth) {
    thump(synth, 46, 0.7, 0.36, 0.3)
    const up = { after: 0.08, attack: 0.3, length: 0.6, loud: 0.13 }
    tone(synth, { from: 392, to: 1318, ...up })
  },
  /** Like a pudding. */
  "cannon lands"(synth) {
    noise(synth, {
      filter: "lowpass",
      from: 700,
      to: 260,
      length: 0.17,
      loud: 0.62,
    })
    boing(synth, { from: 130, to: 98, length: 0.26, loud: 0.42, rate: 9 })
  },
  "fuse lights"(synth) {
    noise(synth, {
      from: 1300,
      to: 1700,
      attack: 0.04,
      length: 0.05,
      loud: 0.42,
    })
    noise(synth, {
      from: 1500,
      after: 0.1,
      attack: 0.05,
      length: 0.2,
      loud: 0.26,
    })
  },
  "fuse sprays"(synth) {
    const fountain = { attack: 0.05, hold: 0.1, length: 0.36, loud: 0.24 }
    noise(synth, { from: 620, to: 950, q: 0.9, ...fountain })
  },
  "fuse rises"(synth) {
    noise(synth, { from: 500, to: 1900, attack: 0.2, length: 0.5, loud: 0.42 })
    tone(synth, { from: 330, to: 1318, attack: 0.3, length: 0.5, loud: 0.13 })
  },
  "fuse sputters"(synth) {
    for (const after of [0, 0.06, 0.16]) {
      noise(synth, { from: 900, after, length: 0.04, loud: 0.46 })
    }
  },
  "fuse bursts"(synth) {
    thump(synth, 52, 0.7, 0.3, 0.6)
    for (const [i, note] of ["A5", "D6", "F5", "C6", "A5", "D5"].entries()) {
      const at = { after: 0.12 + i * 0.06, length: 0.5, loud: 0.17 }
      bell(synth, { pitch: pitchOf(note), ...at })
    }
  },
  "fuse ready": (synth) =>
    knock(synth, { pitch: 520, loud: 0.34, length: 0.05 }),
  "greatScales slams"(synth) {
    bar(synth, { pitch: vary(110, 0.02), length: 0.5, loud: 0.42 })
    for (const [i, after] of [0.05, 0.12, 0.2].entries()) {
      noise(later(synth, after), {
        from: 1700 - i * 200,
        length: 0.04,
        loud: 0.18,
        q: 7,
      })
    }
  },
  "greatScales dips"(synth) {
    bar(synth, { pitch: vary(196, 0.02), length: 0.22, loud: 0.2 })
  },
  "greatScales clinks"(synth) {
    bar(synth, { pitch: vary(988, 0.06), length: 0.1, loud: 0.16 })
  },
}
