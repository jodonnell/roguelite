import {
  beats,
  breath,
  creak,
  flap,
  gulp,
  pop,
  squeak,
  thump,
} from "../materials"
import { bar, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const cough = (synth: Synth, pitch: number, after: number, loud: number) => {
  const shape = { after, attack: 0.01, length: 0.12 }
  noise(synth, { from: pitch * 6, to: pitch * 2.4, q: 0.9, loud, ...shape })
  tone(synth, { from: pitch * 1.6, to: pitch, loud: loud * 0.9, ...shape })
}

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  barge(synth) {
    // Snorts, each shorter than the last, and his feet on the boards.
    beats(5, 0.68, 1.5).forEach((after, i) => {
      const from = 130 + i * 14
      const snort = { after, attack: 0.03, length: 0.07 }
      const wobble = { rate: 34, depth: 20 }
      tone(synth, {
        type: "sawtooth",
        from,
        to: from * 0.8,
        cutoff: 800,
        wobble,
        loud: 0.34,
        ...snort,
      })
      noise(synth, { from: 640 + i * 70, q: 1.2, loud: 0.34, ...snort })
    })
  },
  puffs(synth) {
    // One long breath in through leather, that creaks at the end.
    breath(synth, { from: 210, to: 760, attack: 0.5, length: 0.08, loud: 0.72 })
    creak(synth, {
      from: 140,
      to: 300,
      after: 0.3,
      attack: 0.25,
      length: 0.09,
      loud: 0.3,
    })
  },
  chord(synth) {
    // His half of the pumping: three times, down and up.
    for (const after of [0, 0.26, 0.52]) {
      const down = { after, attack: 0.09, length: 0.1 }
      noise(synth, {
        filter: "lowpass",
        from: 700,
        to: 260,
        loud: 0.42,
        ...down,
      })
      creak(synth, { from: 170, to: 120, loud: 0.24, ...down })
    }
  },
  skylark(synth) {
    // He is squeezed, and doesn't like it.
    squeak(synth, {
      from: 165,
      to: 660,
      attack: 0.66,
      length: 0.12,
      loud: 0.36,
    })
    noise(synth, {
      filter: "lowpass",
      from: 300,
      to: 900,
      attack: 0.62,
      length: 0.14,
      loud: 0.22,
    })
  },
  pogo(synth) {
    // Tin on stone, once and twice, as he tries it out.
    for (const [i, after] of [0, 0.3, 0.54].entries()) {
      bar(synth, { pitch: 392 + i * 74, after, length: 0.16, loud: 0.3 })
      gulp(synth, {
        from: 130,
        to: 260 + i * 60,
        after: after + 0.05,
        attack: 0.06,
        length: 0.07,
        loud: 0.34,
      })
    }
  },
}

/** A fat old bellows: leather, boards and wind. */
export const huffkin: Partial<FoeVoice> = {
  windup: (synth, attack) => (WINDUPS[attack] ?? WINDUPS.barge)(synth),
  strike(synth, attack) {
    if (attack === "puffs") {
      ;[0, 0.22, 0.44].forEach((after, i) =>
        cough(synth, 105 - i * 6, after, 0.5),
      )
    } else if (attack === "skylark") {
      pop(synth, { pitch: 190, loud: 0.62 })
      noise(synth, {
        from: 500,
        to: 2100,
        attack: 0.03,
        length: 0.34,
        loud: 0.34,
      })
    } else if (attack === "chord") cough(synth, 80, 0, 0.5)
    else {
      noise(synth, {
        filter: "lowpass",
        from: 600,
        to: 1100,
        attack: 0.05,
        hold: 0.2,
        length: 0.3,
        loud: 0.42,
      })
      for (const after of beats(6, 0.5)) {
        thump(later(synth, after), 74, 0.24, 0.07, 0.3)
      }
    }
  },
  rest(synth) {
    // He wheezes, out and in and out.
    for (const [after, from, to] of [
      [0.1, 760, 520],
      [0.5, 560, 800],
      [0.9, 720, 430],
    ] as const) {
      breath(synth, { from, to, after, attack: 0.12, length: 0.2, loud: 0.15 })
    }
  },
  hit(synth) {
    noise(synth, {
      filter: "lowpass",
      from: vary(800, 0.1),
      length: 0.11,
      loud: 0.52,
    })
    squeak(synth, { from: 300, to: 240, length: 0.08, loud: 0.2 })
  },
  fell(synth) {
    // All of the wind there ever was in him.
    const last = { after: 0.1, attack: 0.1, length: 1.5 }
    noise(synth, { from: 1100, to: 210, q: 1.2, loud: 0.34, ...last })
    tone(synth, {
      type: "sawtooth",
      from: 175,
      to: 49,
      cutoff: 600,
      wobble: { rate: 13, depth: 9 },
      loud: 0.17,
      ...last,
    })
    flap(synth, { pitch: 420, loud: 0.3, after: 1.5, length: 0.16 })
  },
}
