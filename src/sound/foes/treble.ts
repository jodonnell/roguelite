import { beats, breath, thump } from "../materials"
import { LAST_SIGN, windupOf } from "@/src/sim/foes/treble"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { pitchOf } from "../scale"
import { bar, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

type Pipe = Readonly<{
  from: number
  to?: number
  after?: number
  attack?: number
  hold?: number
  length?: number
  loud: number
}>
/** A tin organ pipe: one clear tone, and the air that makes it. */
const pipe = (
  synth: Synth,
  {
    from,
    to = from,
    after,
    attack = 0.03,
    hold = 0,
    length = 0.14,
    loud,
  }: Pipe,
) => {
  const shape = { after, attack, hold, length }
  const wobble = { rate: 5.5, depth: from / 90 }
  tone(synth, { from, to, wobble, loud, ...shape })
  tone(synth, {
    type: "triangle",
    from: from * 2,
    to: to * 2,
    loud: loud * 0.24,
    ...shape,
  })
  noise(synth, { from: from * 2, to: to * 2, q: 6, loud: loud * 0.3, ...shape })
}

/** What she has seen takes her breath away. All that she does begins with this. */
const gasp = (synth: Synth) =>
  breath(synth, { from: 620, to: 1500, attack: 0.09, length: 0.04, loud: 0.3 })

/**
 * The stone in her tiara flashes, and it is heard as a tuning fork: always as long before
 * she lets go, also when she hurries.
 */
const fork = (synth: Synth, attack: string) => {
  const ahead = LAST_SIGN / (synth.pace ?? 1)
  const after = (windupOf(attack) - ahead) / STEPS_PER_SECOND
  bar(synth, { pitch: pitchOf("A6"), after, length: 0.24, loud: 0.3 })
  bar(synth, { pitch: pitchOf("E6"), after, length: 0.2, loud: 0.13 })
}

/** A ring of hers that is pulled out, or pushed in again: tin on tin. */
const slides = (synth: Synth, after: number, isOut: boolean, loud = 0.17) => {
  const [from, to] = isOut ? [700, 1700] : [1500, 560]
  noise(synth, { from, to, q: 3, after, attack: 0.05, length: 0.07, loud })
}

/** Her part of each wind-up between its start and its last sign. */
const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** She sighs, leans back, and her note hangs there and trembles. */
  timber(synth) {
    slides(synth, 0.12, true)
    pipe(synth, {
      from: 330,
      to: 698,
      after: 0.14,
      attack: 0.16,
      hold: 0.14,
      length: 0.1,
      loud: 0.24,
    })
    pipe(synth, {
      from: 698,
      to: 622,
      after: 0.58,
      attack: 0.06,
      hold: 0.3,
      length: 0.14,
      loud: 0.28,
    })
  },
  /** In with all of it, and then out with one ring for each note. */
  scale(synth) {
    slides(synth, 0.14, false)
    breath(synth, {
      from: 420,
      to: 1050,
      after: 0.16,
      attack: 0.18,
      length: 0.06,
      loud: 0.34,
    })
    for (const [i, note] of ["D4", "F4", "A4", "D5"].entries()) {
      const after = 0.43 + i * 0.105
      slides(synth, after, true, 0.11)
      pipe(synth, {
        from: pitchOf(note),
        after,
        length: i === 3 ? 0.24 : 0.12,
        loud: 0.26,
      })
    }
  },
  /** Three strokes of his, and each time there is more in her. */
  chord(synth) {
    for (const [i, bent] of [1, 1.05, 1.12].entries()) {
      const at = {
        after: 0.14 + i * 0.22,
        attack: 0.07,
        length: 0.13,
        loud: 0.15 + i * 0.03,
      }
      pipe(synth, { from: pitchOf("A4") * bent, ...at })
      pipe(synth, { from: pitchOf("F4") / bent, ...at })
    }
  },
  /** Up on his back, and then down into herself, as a spring. */
  skylark(synth) {
    pipe(synth, { from: 392, to: 784, attack: 0.16, length: 0.1, loud: 0.2 })
    for (const [i, from] of [622, 466, 349].entries()) {
      const after = 0.28 + i * 0.13
      slides(synth, after, false)
      pipe(synth, { from, to: from * 0.9, after, length: 0.1, loud: 0.18 })
    }
  },
  /** She pulls herself up at the ceiling, and it creaks. */
  dive(synth) {
    for (const [i, after] of [0.1, 0.26, 0.42, 0.58].entries()) {
      const from = 330 * 1.19 ** i
      pipe(synth, { from, to: from * 1.1, after, length: 0.12, loud: 0.2 })
      noise(synth, { from: 900, after, length: 0.05, loud: 0.17 })
      slides(synth, after + 0.03, false, 0.1)
    }
  },
  /** She only has her own breath now, and draws it, twice. */
  yodel(synth) {
    breath(synth, {
      from: 380,
      to: 900,
      after: 0.14,
      attack: 0.26,
      length: 0.06,
      loud: 0.4,
    })
    breath(synth, {
      from: 600,
      to: 1400,
      after: 0.5,
      attack: 0.3,
      length: 0.06,
      loud: 0.46,
    })
    pipe(synth, {
      from: 220,
      to: 370,
      after: 0.5,
      attack: 0.3,
      length: 0.1,
      loud: 0.2,
    })
  },
  /** She counts them in. */
  rope(synth) {
    for (const [i, note] of ["D4", "D4", "A4"].entries()) {
      pipe(synth, {
        from: pitchOf(note),
        after: 0.1 + i * 0.19,
        length: 0.14,
        loud: 0.2,
      })
    }
  },
  /** The first drops, one by one and then all together. */
  umbrella(synth) {
    slides(synth, 0.3, true)
    const notes = ["A5", "F5", "C5", "D5", "A5", "F5", "D5"]
    for (const [i, after] of beats(notes.length, 0.5, 1.7).entries()) {
      bar(synth, {
        pitch: pitchOf(notes[i]),
        after: after + 0.12,
        length: 0.15,
        loud: 0.14 + i * 0.022,
      })
    }
  },
}

/** Dame Treble: whatever she does, she does it in tune. She thinks. */
export const treble: Partial<FoeVoice> = {
  windup(synth, attack) {
    gasp(synth)
    WINDUPS[attack]?.(synth)
    fork(synth, attack)
  },
  strike(synth, attack) {
    if (attack === "timber") {
      noise(synth, { from: 400, to: 1300, attack: 0.1, length: 0.1, loud: 0.3 })
      bar(synth, { pitch: 196, after: 0.14, length: 0.5, loud: 0.46 })
      thump(later(synth, 0.14), 62, 0.5, 0.2, 0.3)
    } else if (attack === "dive") {
      pipe(synth, { from: 988, to: 262, attack: 0.04, length: 0.3, loud: 0.26 })
    } else if (attack === "yodel") {
      pipe(synth, { from: 220, length: 0.24, loud: 0.3 })
      pipe(synth, { from: 523, after: 0.24, length: 0.24, loud: 0.17 })
    } else if (attack === "chord") {
      for (const note of ["D4", "F4", "A4", "C5"]) {
        pipe(synth, {
          from: vary(pitchOf(note), 0.012),
          hold: 0.1,
          length: 0.36,
          loud: 0.15,
        })
      }
    } else if (attack === "umbrella") {
      // It rains for as long as she can hold it.
      const notes = ["D5", "F5", "A5", "C5"]
      for (let i = 0; i < 24; i += 1) {
        bar(synth, {
          pitch: vary(pitchOf(notes[(i * 3) % 4]), 0.004),
          after: i * 0.062,
          length: 0.14,
          loud: 0.15 * (1 - i / 34),
        })
      }
      pipe(synth, {
        from: pitchOf("D4"),
        attack: 0.12,
        hold: 0.9,
        length: 0.4,
        loud: 0.13,
      })
    } else if (attack === "rope" || attack === "tangle") {
      // And off it goes.
      pipe(synth, { from: pitchOf("D5"), length: 0.2, loud: 0.13 })
    } else pipe(synth, { from: pitchOf("A5"), length: 0.26, loud: 0.17 })
  },
  rest: (synth) =>
    pipe(synth, {
      from: 440,
      to: 392,
      after: 0.1,
      attack: 0.1,
      length: 0.3,
      loud: 0.07,
    }),
  hit(synth) {
    bar(synth, { pitch: vary(587, 0.03), length: 0.2, loud: 0.34 })
    noise(synth, { from: 1100, length: 0.05, loud: 0.17 })
  },
  fell(synth) {
    // Her last note, and then her tubes shut into each other, one after the other.
    pipe(synth, {
      from: 587,
      to: 98,
      after: 0.3,
      hold: 0.3,
      length: 0.28,
      loud: 0.22,
    })
    for (const [i, after] of [0.77, 0.9, 1.04].entries()) {
      bar(synth, {
        pitch: 392 - i * 66,
        after,
        length: 0.4 - i * 0.1,
        loud: 0.3 + i * 0.05,
      })
    }
  },
}
