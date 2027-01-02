import { beats, breath, thump } from "../materials"
import { pitchOf } from "../scale"
import { bar, later, noise, slower, type Synth, tone, vary } from "../synth"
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

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** She leans, and her note leans with her. */
  timber: (synth) =>
    pipe(synth, {
      from: 587,
      to: 196,
      attack: 0.1,
      hold: 0.42,
      length: 0.17,
      loud: 0.3,
    }),
  scale(synth) {
    for (const [i, note] of ["D4", "F4", "A4", "D5", "F5"].entries()) {
      pipe(synth, {
        from: pitchOf(note),
        after: i * 0.13,
        length: 0.13,
        loud: 0.26,
      })
    }
  },
  /** Her half of it: three times, and each time she is further off. */
  chord(synth) {
    for (const [i, bent] of [1, 1.03, 1.07].entries()) {
      const at = { after: i * 0.26, attack: 0.07, length: 0.13, loud: 0.17 }
      pipe(synth, { from: pitchOf("A4") * bent, ...at })
      pipe(synth, { from: pitchOf("F4") / bent, ...at })
    }
  },
  /** Up on his back, step by step. */
  skylark(synth) {
    for (const [i, note] of ["A4", "D5", "A5"].entries()) {
      pipe(synth, {
        from: pitchOf(note),
        after: i * 0.29,
        attack: 0.12,
        length: 0.14,
        loud: 0.17,
      })
    }
  },
  /** She is stuck in the ceiling, and works herself loose. */
  dive(synth) {
    for (const [i, after] of [0, 0.14, 0.27, 0.38, 0.48, 0.57].entries()) {
      bar(synth, { pitch: i % 2 ? 622 : 523, after, length: 0.12, loud: 0.3 })
      noise(synth, { from: 900, after, length: 0.05, loud: 0.17 })
    }
  },
  /** She only has her own breath now, and draws it. */
  yodel(synth) {
    breath(synth, {
      from: 480,
      to: 1150,
      attack: 0.28,
      length: 0.06,
      loud: 0.42,
    })
    pipe(synth, {
      from: 294,
      to: 440,
      after: 0.34,
      attack: 0.18,
      length: 0.12,
      loud: 0.3,
    })
  },
  /** She counts them in. */
  rope(synth) {
    for (const [i, note] of ["D4", "D4", "A4"].entries()) {
      pipe(synth, {
        from: pitchOf(note),
        after: i * 0.26,
        attack: 0.02,
        length: 0.2,
        loud: 0.2,
      })
    }
  },
  /** The first drops, one by one and then all together. */
  umbrella(synth) {
    const notes = ["A5", "F5", "C5", "D5", "A5", "F5", "D5", "A5", "C5"]
    for (const [i, after] of beats(notes.length, 0.72, 1.7).entries()) {
      bar(synth, {
        pitch: pitchOf(notes[i]),
        after,
        length: 0.15,
        loud: 0.14 + i * 0.022,
      })
    }
  },
}

/** She warns for longer before these than they were written for. */
const LONGER = ["timber", "chord", "dive", "yodel"]

/** Dame Treble: whatever she does, she does it in tune. She thinks. */
export const treble: Partial<FoeVoice> = {
  windup: (synth, attack) =>
    (WINDUPS[attack] ?? WINDUPS.scale)(
      LONGER.includes(attack) ? slower(synth, 1.28) : synth,
    ),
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
  antics: {
    // Struck before she had her breath back.
    gasps: (synth) =>
      pipe(synth, {
        from: 523,
        to: 349,
        attack: 0.02,
        length: 0.2,
        loud: 0.13,
      }),
  },
  hit(synth) {
    bar(synth, { pitch: vary(587, 0.03), length: 0.2, loud: 0.34 })
    noise(synth, { from: 1100, length: 0.05, loud: 0.17 })
  },
  fell(synth) {
    // Her note, all the way down, and tin on stone.
    pipe(synth, {
      from: 587,
      to: 98,
      after: 0.08,
      hold: 0.2,
      length: 1,
      loud: 0.22,
    })
    for (const [i, after] of [1.15, 1.32, 1.42].entries()) {
      bar(synth, {
        pitch: 262 + i * 30,
        after,
        length: 0.4 - i * 0.1,
        loud: 0.3 - i * 0.07,
      })
    }
  },
}
