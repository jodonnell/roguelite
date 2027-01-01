import {
  beats,
  boing,
  breath,
  click,
  creak,
  flap,
  flick,
  gulp,
  jingle,
  knock,
  mumble,
  pop,
  squeak,
  thump,
} from "../materials"
import { glow } from "../glass"
import { pitchOf } from "../scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { Sounds } from "./sounds"

const slides = (synth: Synth, from: number, to: number) => {
  noise(synth, { from, to, attack: 0.05, length: 0.13, loud: 0.5, q: 1.3 })
  creak(synth, {
    from: from / 3,
    to: to / 3,
    attack: 0.05,
    length: 0.08,
    loud: 0.26,
  })
}
const drawer: Sounds = {
  slides: (synth) => slides(synth, 420, 700),
  shuts(synth) {
    slides(synth, 700, 420)
    knock(synth, { pitch: 230, loud: 0.62, after: 0.14 })
  },
  /** Stubborn. */
  sticks(synth) {
    thump(synth, 96, 0.42, 0.1, 0.3)
    creak(synth, { from: 147, to: 165, attack: 0.03, length: 0.05, loud: 0.42 })
  },
}
/** The same thing, but far larger. */
const deeper =
  (sound: (synth: Synth) => void) =>
  (synth: Synth): void =>
    sound({ ...synth, tune: (synth.tune ?? 1) * 0.68, pace: 1.3 })

const zip = (synth: Synth, from: number, to: number) => {
  // As long as a street.
  beats(24, 0.62, 1.1).forEach((after, i) => {
    const pitch = from * (to / from) ** (i / 24)
    noise(synth, { from: pitch, after, length: 0.018, loud: 0.36, q: 2.4 })
  })
}

/** What turns, slides, opens and winds. Most of it hasn't been oiled for long. */
export const works: Sounds = {
  "littleHouse shakes"(synth) {
    // Every beam of the large one, and every cup of the small one.
    thump(synth, 62, 0.7, 0.4)
    creak(later(synth, 0.06), { from: 150, to: 120, loud: 0.3 })
    jingle(later(synth, 0.1), 4, 0.2)
  },
  "drawer slides": drawer.slides,
  "drawer shuts": drawer.shuts,
  "drawer sticks": drawer.sticks,
  "stuckDrawer slides": deeper(drawer.slides),
  "stuckDrawer shuts": deeper(drawer.shuts),
  "stuckDrawer sticks": deeper(drawer.sticks),
  /** A deep breath out, with soot in it. */
  "bellows blows"(synth) {
    breath(synth, { from: 760, to: 300, attack: 0.05, length: 0.4, loud: 0.62 })
    creak(synth, { from: 165, to: 110, attack: 0.1, length: 0.16, loud: 0.26 })
  },
  "bookLift rises"(synth) {
    for (const [i, after] of beats(4, 0.5).entries()) {
      const from = 260 + (i % 2) * 90
      creak(synth, {
        from,
        to: from * 1.2,
        after,
        attack: 0.05,
        length: 0.06,
        loud: 0.42,
      })
    }
  },
  "bookLift stops": (synth) => thump(synth, 92, 0.42, 0.14, 0.15),
  "bedWheel turns"(synth) {
    // A mill that groans, with springs in it.
    creak(synth, { from: 105, to: 147, attack: 0.3, length: 0.3, loud: 0.62 })
    for (const after of [0.2, 0.42, 0.6]) {
      boing(synth, {
        from: vary(330, 0.1),
        to: 294,
        after,
        length: 0.14,
        loud: 0.17,
        rate: 24,
      })
    }
  },
  "bedWheel stops"(synth) {
    thump(synth, 74, 0.42, 0.16, 0.1)
    mumble(synth, {
      pitch: 131,
      syllables: 2,
      loud: 0.13,
      after: 0.17,
      cutoff: 700,
    })
  },
  "trolley rolls"(synth) {
    for (const [i, after] of beats(8, 0.6).entries()) {
      noise(synth, {
        filter: "lowpass",
        from: 700,
        after,
        length: 0.05,
        loud: 0.42,
      })
      // One of the four wheels squeaks.
      if (i % 4 === 1)
        squeak(synth, { from: 780, to: 880, after, length: 0.05, loud: 0.17 })
    }
  },
  "trolley bumps"(synth) {
    thump(synth, 88, 0.5, 0.12, 0.3)
    boing(synth, {
      from: 220,
      to: 196,
      after: 0.04,
      length: 0.2,
      loud: 0.26,
      rate: 16,
    })
  },
  "saw saws"(synth) {
    for (const [after, from, to] of [
      [0, 620, 1050],
      [0.2, 1050, 620],
    ] as const) {
      noise(synth, {
        from,
        to,
        after,
        attack: 0.07,
        length: 0.09,
        loud: 0.5,
        q: 2,
      })
    }
  },
  "saw sticks": (synth) =>
    boing(synth, { from: 294, to: 247, length: 0.4, loud: 0.42, rate: 13 }),
  "spool rolls"(synth) {
    for (const [i, after] of beats(10, 0.62, 1.8).entries()) {
      knock(synth, {
        pitch: 190 + (i % 2) * 45,
        loud: 0.34,
        after,
        length: 0.05,
      })
    }
  },
  "spool lands"(synth) {
    thump(synth, 78, 0.5, 0.15, 0.2)
    noise(synth, {
      from: 1300,
      to: 700,
      after: 0.05,
      attack: 0.03,
      length: 0.2,
      loud: 0.26,
    })
  },
  "turnpole turn"(synth) {
    creak(synth, { from: 247, to: 350, attack: 0.08, length: 0.08, loud: 0.42 })
    breath(synth, {
      from: 520,
      to: 1100,
      attack: 0.09,
      length: 0.09,
      loud: 0.3,
    })
  },
  "zip opens": (synth) => zip(synth, 700, 1900),
  "zip closes": (synth) => zip(synth, 1900, 700),
  "zip catches": (synth) => click(synth, { pitch: 660, loud: 0.42 }),
  "zip sticks"(synth) {
    for (const after of [0, 0.07, 0.12]) {
      noise(synth, { from: 1100, after, length: 0.03, loud: 0.46, q: 2 })
    }
  },
  "zip stops": (synth) => bar(synth, { pitch: 988, length: 0.2, loud: 0.3 }),
  "mouseTrap winds"(synth) {
    for (const [i, after] of beats(9, 0.7, 0.9).entries()) {
      click(synth, { pitch: 350 + i * 22, loud: 0.26, after })
    }
  },
  "visor clanks"(synth) {
    bar(synth, { pitch: 392, length: 0.36, loud: 0.3 })
    bar(synth, { pitch: 587, after: 0.05, length: 0.24, loud: 0.18 })
  },
  "knightHand creaks": (synth) =>
    creak(synth, {
      from: 220,
      to: 330,
      attack: 0.18,
      length: 0.14,
      loud: 0.62,
    }),
  "knightHand stops"(synth) {
    bar(synth, { pitch: 196, length: 0.2, loud: 0.42 })
    knock(synth, { pitch: 165, loud: 0.34 })
  },
  "popUp folds": (synth) =>
    noise(synth, {
      from: 1300,
      to: 620,
      attack: 0.09,
      length: 0.13,
      loud: 0.42,
      q: 0.8,
    }),
  "popUp standsUp"(synth) {
    noise(synth, {
      from: 620,
      to: 1700,
      attack: 0.09,
      length: 0.06,
      loud: 0.42,
      q: 0.8,
    })
    knock(synth, { pitch: 440, loud: 0.42, after: 0.13, length: 0.05 })
  },
  "diary turns": (synth) =>
    noise(synth, {
      from: 420,
      to: 1500,
      attack: 0.3,
      length: 0.26,
      loud: 0.42,
      q: 0.8,
    }),
  "diary lies"(synth) {
    flap(synth, { pitch: 620, loud: 0.62, length: 0.14 })
    thump(synth, 105, 0.3, 0.1, 0.2)
  },
  "weatherPair turns"(synth) {
    for (const [i, after] of beats(5, 0.36).entries()) {
      knock(synth, {
        pitch: 300 + (i % 2) * 60,
        loud: 0.34,
        after,
        length: 0.04,
      })
    }
  },
  "weatherPair rains"(synth) {
    for (const after of beats(9, 0.7)) {
      const from = vary(620, 0.2)
      tone(synth, {
        from,
        to: from * 1.4,
        after: vary(after, 0.2),
        length: 0.04,
        loud: 0.2,
      })
    }
  },
  /** A cuckoo that is glad. */
  "weatherPair shines"(synth) {
    for (const [i, note] of ["A4", "F4"].entries()) {
      const call = { after: i * 0.24, attack: 0.02, length: 0.2, loud: 0.34 }
      tone(synth, { from: pitchOf(note), ...call })
    }
  },
  "doorman grumbles": (synth) =>
    mumble(synth, { pitch: 98, syllables: 3, loud: 0.34, cutoff: 700 }),
  "doorman wakes"(synth) {
    const yawn = { attack: 0.2, length: 0.36, loud: 0.26, cutoff: 700 }
    tone(synth, { type: "sawtooth", from: 165, to: 87, ...yawn })
  },
  "doorman opens"(synth) {
    knock(synth, { pitch: 196, loud: 0.5 })
    creak(synth, {
      from: 131,
      to: 196,
      after: 0.1,
      attack: 0.2,
      length: 0.2,
      loud: 0.5,
    })
  },
  "thimbles shows": (synth) =>
    bar(synth, { pitch: 988, length: 0.07, loud: 0.34 }),
  "thimbles swaps"(synth) {
    noise(synth, {
      from: vary(900, 0.12),
      to: 1700,
      attack: 0.03,
      length: 0.06,
      loud: 0.42,
    })
    bar(synth, { pitch: 1175, after: 0.07, length: 0.04, loud: 0.17 })
  },
  /** Two fingers, that drum. */
  "thimbles asks"(synth) {
    for (const after of [0, 0.08, 0.26, 0.34]) {
      knock(synth, { pitch: 420, loud: 0.3, after, length: 0.04 })
    }
  },
  "thimbles lifts": (synth) =>
    bar(synth, { pitch: 740, length: 0.16, loud: 0.34 }),
  "thimbles pays": (synth) => jingle(synth, 6, 0.17),
  "thimbles laughs"(synth) {
    // It snaps its fingers.
    for (const after of [0, 0.15, 0.3]) {
      noise(synth, {
        from: 1500,
        after,
        attack: 0.001,
        length: 0.03,
        loud: 0.62,
        q: 1.4,
      })
    }
  },
  "lighthouse shines": (synth) => glow(synth, pitchOf("A4"), 0.3, 0.7),
  "lighthouse dazzles": (synth) =>
    bell(synth, { pitch: vary(1318, 0.02), length: 0.35, loud: 0.26 }),
  "nightLamp lights"(synth) {
    noise(synth, { from: 520, to: 1300, attack: 0.09, length: 0.2, loud: 0.42 })
    glow(synth, pitchOf("D5"), 0.12, 0.4)
  },
  /** A carpet that is beaten, slowly. */
  "moth takesOff"(synth) {
    for (const after of [0, 0.17, 0.32, 0.45]) {
      flap(synth, { pitch: 480, loud: 0.5, after, length: 0.09 })
    }
  },
  "moth sheds": (synth) => jingle(synth, 9, 0.08, 0.03),
  "letterGoose honk"(synth) {
    // Through paper.
    const horn = { attack: 0.02, length: 0.2, loud: 0.3, cutoff: 1100 }
    tone(synth, {
      type: "sawtooth",
      from: 311,
      to: 262,
      wobble: { rate: 40, depth: 34 },
      ...horn,
    })
    flick(synth, { pitch: 1500, loud: 0.34 })
    creak(synth, { from: 165, to: 220, after: 0.2, loud: 0.26 })
  },
  /** Far too low for a giggle. It is in stone. */
  "aunt laughs": (synth) =>
    mumble(synth, {
      pitch: 87,
      syllables: 5,
      loud: 0.42,
      apart: 0.12,
      bends: 1.15,
      cutoff: 700,
    }),
  "aunt shakes"(synth) {
    noise(synth, {
      filter: "lowpass",
      from: 420,
      attack: 0.1,
      length: 0.4,
      loud: 0.62,
    })
    creak(synth, { from: 98, to: 123, attack: 0.1, length: 0.2, loud: 0.42 })
  },
  "aunt pearls"(synth) {
    for (const after of beats(11, 0.7, 0.8)) {
      const pitch = vary(784, 0.15)
      knock(synth, { pitch, loud: 0.24, after, length: 0.03 })
    }
  },
  "hatStack knocks"(synth) {
    for (const [i, after] of [0, 0.1, 0.21].entries()) {
      flap(synth, { pitch: 620 - i * 70, loud: 0.42, after })
      thump(later(synth, after), 150 - i * 15, 0.2, 0.07, 0.1)
    }
  },
  /** And one hat rolls on. */
  "hatStack breaks"(synth) {
    noise(synth, { filter: "lowpass", from: 900, length: 0.12, loud: 0.5 })
    for (const [i, after] of beats(7, 0.6, 0.8).entries()) {
      flap(synth, { pitch: 520, loud: 0.34 - i * 0.03, after, length: 0.05 })
    }
  },
  "keyhole rattles"(synth) {
    for (const after of [0, 0.06, 0.12]) {
      bar(synth, { pitch: vary(620, 0.05), after, length: 0.05, loud: 0.3 })
    }
  },
  "keyhole opens"(synth) {
    // The lock turns twice.
    for (const after of [0, 0.18]) {
      click(synth, {
        pitch: 420 + after * 600,
        loud: 0.42,
        after,
        length: 0.06,
      })
    }
    creak(synth, { from: 220, to: 330, after: 0.32, attack: 0.14, loud: 0.42 })
  },
  "strayKey jingles": (synth) => jingle(synth, 3, 0.13, 0.05),
  "rose opens"(synth) {
    for (const [i, note] of ["D4", "F4", "A4", "C5"].entries()) {
      glow(later(synth, i * 0.07), pitchOf(note), 0.24, 0.8)
    }
    noise(synth, { from: 900, to: 1700, attack: 0.2, length: 0.3, loud: 0.17 })
  },
  "rose spills"(synth) {
    for (const [i, after] of beats(5, 0.3).entries()) {
      gulp(synth, { from: 700 - i * 60, to: 1000 - i * 60, after, loud: 0.24 })
    }
  },
  /** A green creak, each higher than the last if there are more. */
  "bud unfolds"(synth) {
    const from = vary(330, 0.2)
    creak(synth, {
      from,
      to: from * 1.5,
      attack: 0.09,
      length: 0.09,
      loud: 0.42,
    })
    pop(synth, { pitch: 392, loud: 0.17, after: 0.17 })
  },
}
