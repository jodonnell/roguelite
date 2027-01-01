import {
  beats,
  boing,
  chime,
  flap,
  flick,
  gulp,
  knock,
  pop,
  squeak,
  thump,
} from "../materials"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { Sounds } from "./sounds"

const splash = (synth: Synth, loud: number, pitch = 1100) => {
  noise(synth, {
    from: pitch,
    to: pitch / 3,
    q: 0.7,
    attack: 0.01,
    length: 0.26,
    loud,
  })
  gulp(synth, {
    from: 175,
    to: 330,
    after: 0.08,
    length: 0.1,
    loud: loud * 0.6,
  })
}

/** What is wet, sticky, or both. */
export const wet: Sounds = {
  "springs throws"(synth) {
    // A whole bed of them, each with a note of its own.
    ;[131, 165, 196, 247].forEach((from, i) =>
      boing(synth, {
        from,
        to: from * 2,
        after: i * 0.035,
        length: 0.3,
        loud: 0.34,
        rate: 17 + i * 3,
      }),
    )
  },
  "bedsheet comes": (synth) =>
    flap(synth, { pitch: 700, loud: 0.46, length: 0.16 }),
  "bedsheet slides"(synth) {
    noise(synth, { from: 520, to: 900, attack: 0.08, length: 0.17, loud: 0.42 })
  },
  "bedsheet tears"(synth) {
    for (const [i, after] of beats(8, 0.24).entries()) {
      noise(synth, {
        from: 900 + i * 110,
        after,
        length: 0.035,
        loud: 0.5,
        q: 1.8,
      })
    }
  },
  "bedsheet thrownOff"(synth) {
    flap(synth, { pitch: 900, loud: 0.62, length: 0.13 })
    flap(synth, { pitch: 520, loud: 0.34, after: 0.2, length: 0.12 })
  },
  "sand pops"(synth) {
    pop(synth, { pitch: 262, loud: 0.62 })
    noise(synth, {
      from: 1300,
      to: 900,
      after: 0.06,
      attack: 0.05,
      hold: 0.3,
      length: 0.6,
      loud: 0.26,
    })
  },
  /** A kitchen timer. */
  "sand done"(synth) {
    for (const after of beats(7, 0.32)) {
      bar(synth, { pitch: 1175, after, length: 0.05, loud: 0.24 })
    }
  },
  "jelly wobbles": (synth) =>
    boing(synth, { from: 165, to: 147, length: 0.36, loud: 0.42, rate: 11 }),
  "jelly boings"(synth) {
    boing(synth, { from: 165, to: 494, length: 0.34, loud: 0.5, rate: 15 })
    gulp(synth, { from: 220, to: 500, loud: 0.26 })
  },
  "cork bobs": (synth) => knock(synth, { pitch: 294, loud: 0.42 }),
  "cork dunks": (synth) =>
    gulp(synth, { from: 392, to: 147, attack: 0.03, length: 0.2, loud: 0.5 }),
  /** The best cork of the year. */
  "cork pops"(synth) {
    squeak(synth, {
      from: 392,
      to: 660,
      attack: 0.09,
      length: 0.03,
      loud: 0.26,
    })
    const at = 0.13
    pop(synth, { pitch: 233, loud: 0.76, after: at })
    tone(synth, { from: 180, to: 70, after: at, length: 0.16, loud: 0.5 })
    noise(synth, {
      from: 1300,
      to: 700,
      after: at + 0.03,
      attack: 0.05,
      length: 0.4,
      loud: 0.26,
    })
  },
  "inkNib taps"(synth) {
    bar(synth, { pitch: vary(880, 0.05), length: 0.07, loud: 0.34 })
  },
  /** A quill runs over paper, and is pleased with itself at the end of the line. */
  "goodLine writes"(synth) {
    for (const after of beats(9, 0.6, 1.1))
      flick(synth, { pitch: 1900, loud: 0.26, after })
    chime(synth, 659, 0.24, 0.5)
  },
  "goodLine done"(synth) {
    for (const [i, pitch] of [523, 659, 784, 1047].entries())
      chime(later(synth, 0.5 + i * 0.13), pitch, 0.28, 0.8)
  },
  "inkNib drips": (synth) =>
    gulp(synth, { from: 262, to: 587, attack: 0.02, length: 0.09, loud: 0.46 }),
  "inkNib splashes": (synth) => splash(synth, 0.5, 900),
  /** Squeaking tap, then a gush, and bubbles, each on a note of its own. */
  "suds pours"(synth) {
    squeak(synth, { from: 587, to: 784, length: 0.1, loud: 0.26 })
    noise(synth, {
      from: 700,
      to: 1100,
      after: 0.14,
      attack: 0.07,
      length: 0.4,
      loud: 0.42,
    })
    for (const [i, after] of [0.3, 0.42, 0.51, 0.66].entries()) {
      pop(synth, { pitch: [440, 587, 349, 523][i], loud: 0.17, after })
    }
  },
  "cauldron tips"(synth) {
    for (const after of [0, 0.09, 0.2]) {
      bar(synth, { pitch: vary(262, 0.06), after, length: 0.12, loud: 0.34 })
    }
  },
  "cauldron pours"(synth) {
    for (const [i, after] of [0, 0.16, 0.34, 0.5].entries()) {
      const from = 131 + (i % 2) * 24
      gulp(synth, {
        from,
        to: from * 1.9,
        after,
        attack: 0.05,
        length: 0.12,
        loud: 0.5,
      })
    }
  },
  "cauldron splashes"(synth) {
    splash(synth, 0.42, 700)
    // With peas in it.
    for (const after of beats(6, 0.36)) {
      knock(synth, {
        pitch: vary(700, 0.15),
        loud: 0.17,
        after: 0.15 + after,
        length: 0.03,
      })
    }
  },
  /** It comes up from very far down. */
  "toad croaks"(synth) {
    const croak = { attack: 0.03, hold: 0.12, length: 0.26, loud: 0.42 }
    const wobble = { rate: 34, depth: 34 }
    tone(synth, {
      type: "sawtooth",
      from: 82,
      to: 110,
      cutoff: 700,
      wobble,
      ...croak,
    })
  },
  "toad licks"(synth) {
    noise(synth, {
      from: 700,
      to: 1700,
      attack: 0.04,
      length: 0.05,
      loud: 0.42,
    })
    gulp(synth, { from: 294, to: 175, after: 0.09, loud: 0.5 })
  },
  "toad reaches"(synth) {
    noise(synth, {
      from: 520,
      to: 1500,
      attack: 0.17,
      length: 0.08,
      loud: 0.42,
    })
    gulp(synth, { from: 262, to: 147, after: 0.24, loud: 0.5 })
  },
  "toad rolls"(synth) {
    for (const [i, after] of beats(9, 0.3, 1.6).entries()) {
      noise(synth, { from: 700 + i * 80, after, length: 0.03, loud: 0.42 })
    }
    pop(synth, { pitch: 196, loud: 0.34, after: 0.33 })
  },
  "urn sneezes"(synth) {
    // Through a lid.
    noise(synth, { from: 420, to: 900, attack: 0.16, length: 0.04, loud: 0.42 })
    noise(synth, {
      from: 1500,
      to: 520,
      after: 0.22,
      attack: 0.005,
      length: 0.14,
      loud: 0.46,
    })
    bell(synth, {
      pitch: 415,
      after: 0.24,
      length: 0.2,
      loud: 0.26,
      bent: 0.06,
    })
  },
  "urn opens"(synth) {
    flap(synth, { pitch: 420, loud: 0.42 })
    bell(synth, { pitch: 440, length: 1.1, loud: 0.24 })
    thump(synth, 131, 0.2, 0.08, 0.2)
  },
}
