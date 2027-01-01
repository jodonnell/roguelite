import { glow, tinkle } from "./glass"
import {
  beats,
  boing,
  breath,
  chime,
  click,
  creak,
  flick,
  gulp,
  knock,
  pop,
  thump,
} from "./materials"
import { pitchOf } from "./scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "./synth"

/* What champions do beside their tricks, which are in `foes/tricks.ts`. */

export const championSounds = {
  /** A wet rubber ball comes down, and is off again. */
  bounced(synth: Synth) {
    const from = vary(147, 0.06)
    boing(synth, { from, to: from * 2, length: 0.2, loud: 0.46, rate: 14 })
    gulp(synth, { from: 330, to: 175, loud: 0.26 })
  },
  /** A stroke of a racket, with ink in it: it goes back faster than it came. */
  sentBack(synth: Synth) {
    thump(synth, 147, 0.62, 0.12, 0.5)
    boing(synth, { from: 330, to: 587, length: 0.14, loud: 0.34, rate: 38 })
    noise(synth, {
      from: 700,
      to: 1700,
      after: 0.03,
      attack: 0.02,
      length: 0.17,
      loud: 0.42,
    })
  },
  /** A small crown spins on the stone until it lies still. Then it is yours. */
  crownFell(synth: Synth) {
    beats(15, 1, 1.9).forEach((after, i) => {
      const pitch = vary(740 + (i % 2) * 90, 0.015)
      bar(synth, { pitch, after, length: 0.07, loud: 0.24 - i * 0.008 })
    })
    for (const [i, note] of ["D4", "A4", "D5", "F5", "A5"].entries()) {
      const at = later(synth, 1.02 + i * 0.06)
      chime(at, pitchOf(note), 0.24, 1.3)
      glow(at, pitchOf(note), 0.1, 1)
    }
  },
  /** A pot of ink, with the pot. */
  splash(synth: Synth) {
    thump(synth, 52, 0.62, 0.2, 0.2)
    noise(synth, { from: 1100, to: 240, length: 0.36, loud: 0.5, q: 0.8 })
    for (const [i, after] of [0.1, 0.17, 0.27].entries()) {
      bell(synth, {
        pitch: 620 - i * 90,
        after,
        length: 0.14,
        loud: 0.17,
        bent: 0.07,
      })
    }
    gulp(synth, { from: 147, to: 294, after: 0.24, length: 0.12, loud: 0.34 })
  },
  /** A cake and a bookend: dull, and then crumbs. */
  crash(synth: Synth) {
    thump(synth, 60, 0.72, 0.22, 0.3)
    knock(synth, { pitch: 196, loud: 0.5, length: 0.12 })
    for (const after of beats(8, 0.42, 0.7)) {
      flick(synth, { pitch: vary(1000, 0.2), loud: 0.24, after: 0.12 + after })
    }
  },
  /** The bell of a sheep, in a hurry. */
  chime(synth: Synth) {
    for (const [i, after] of [0, 0.08, 0.15].entries()) {
      bell(synth, {
        pitch: vary(587, 0.02),
        after,
        length: 0.17,
        loud: 0.26 - i * 0.05,
        bent: 0.05,
      })
    }
  },
  /** Heavy glass comes down on its chains, and one lock after the other falls shut. */
  gatesShut(synth: Synth) {
    for (const after of beats(7, 0.24)) {
      bar(synth, { pitch: vary(494, 0.06), after, length: 0.04, loud: 0.2 })
    }
    thump(later(synth, 0.24), 44, 0.72, 0.36, 0.4)
    bell(synth, {
      pitch: 147,
      after: 0.24,
      length: 0.7,
      loud: 0.26,
      bent: 0.05,
    })
    for (const [i, after] of [0.46, 0.58, 0.68].entries()) {
      click(synth, { pitch: 330 - i * 45, loud: 0.5, after, length: 0.07 })
    }
  },
  /** Many small feet come running, from the other side of the gate that has just shut. */
  followed(synth: Synth) {
    for (const [i, after] of beats(8, 0.7).entries()) {
      click(later(synth, 0.8), {
        pitch: vary(i % 2 ? 196 : 165, 0.05),
        loud: 0.16 + i * 0.03,
        after,
        length: 0.05,
      })
    }
  },
  /** And up again, relieved. */
  gatesOpened(synth: Synth) {
    click(synth, { pitch: 330, loud: 0.42, length: 0.06 })
    beats(9, 0.5, 1.4).forEach((after, i) =>
      bar(synth, { pitch: 440 + i * 26, after, length: 0.05, loud: 0.2 }),
    )
    breath(synth, { from: 420, to: 1300, attack: 0.3, length: 0.3, loud: 0.34 })
    for (const [i, note] of ["D5", "A5", "D6"].entries()) {
      chime(later(synth, 0.36 + i * 0.09), pitchOf(note), 0.24, 0.9)
    }
  },
  /** The room draws in its breath: the next ones are at the gate. */
  waveComes(synth: Synth) {
    breath(synth, {
      from: 260,
      to: 1100,
      attack: 0.46,
      length: 0.07,
      loud: 0.62,
    })
    const low = { attack: 0.42, length: 0.2, loud: 0.34 }
    tone(synth, { from: 73, to: 110, ...low })
    creak(synth, { from: 98, to: 131, attack: 0.4, length: 0.1, loud: 0.26 })
  },
  arrived(synth: Synth) {
    pop(synth, { pitch: 262, loud: 0.42 })
    bar(synth, { pitch: pitchOf("A5"), after: 0.05, length: 0.24, loud: 0.17 })
  },
  /** A whistle that goes down and down, and far below somebody lands in something soft. */
  fellOff(synth: Synth) {
    tone(synth, { from: 880, to: 196, attack: 0.03, length: 0.42, loud: 0.3 })
    noise(synth, { from: 900, to: 240, length: 0.4, loud: 0.3, q: 2 })
    pop(synth, { pitch: 110, loud: 0.34, after: 0.44 })
  },
  /** Small blades slide home, one after the other, and are content with it. */
  spikesFold(synth: Synth) {
    for (let i = 0; i < 7; i += 1) {
      const after = 0.05 + i * 0.065
      const from = 1700 - i * 130
      noise(synth, {
        from,
        to: from * 0.6,
        length: 0.05,
        loud: 0.34,
        q: 3,
        after,
      })
      click(synth, { pitch: 520 - i * 30, loud: 0.17, after: after + 0.04 })
    }
    bar(synth, { pitch: pitchOf("D5"), after: 0.56, length: 0.5, loud: 0.2 })
    tinkle(later(synth, 0.6), 2, 0.05)
  },
}
