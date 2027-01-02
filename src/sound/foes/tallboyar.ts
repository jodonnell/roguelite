import {
  beats,
  boing,
  breath,
  creak,
  flap,
  jingle,
  knock,
  squeak,
  thump,
} from "../materials"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A voice from deep inside a chest of drawers, which has been shut for long. */
const grumble = (
  synth: Synth,
  from: number,
  to: number,
  { after = 0, length = 0.5, loud = 0.3 } = {},
) => {
  for (const [high, part] of [
    [1, 1],
    [1.5, 0.45],
  ] as const) {
    tone(synth, {
      type: "sawtooth",
      from: from * high,
      to: to * high,
      cutoff: 620,
      after,
      attack: 0.08,
      hold: length * 0.4,
      length: length * 0.6,
      wobble: { rate: 17, depth: from / 9 },
      loud: loud * part,
    })
  }
}

/** Wood that rattles in wood, faster and faster. */
const rattle = (synth: Synth, count: number, seconds: number, pitch: number) =>
  beats(count, seconds, 0.7).forEach((after, i) =>
    knock(synth, {
      pitch: pitch + (i % 2) * 70,
      after,
      loud: 0.34 + i * 0.012,
    }),
  )

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  wake(synth) {
    // One pair of knobs after the other, and then he clears his throat.
    beats(9, 1.1, 0.85).forEach((after, i) =>
      bar(synth, { pitch: 330 + i * 62, after, length: 0.08, loud: 0.16 }),
    )
    grumble(synth, 74, 98, { after: 1.15, length: 0.6, loud: 0.4 })
  },
  shuts(synth) {
    rattle(synth, 14, 0.92, 320)
    squeak(synth, { from: 300, to: 520, attack: 0.74, length: 0.2, loud: 0.16 })
  },
  grabs(synth) {
    // Cloth that is pulled out of a wall, hand over hand.
    for (const after of [0, 0.32, 0.62, 0.88]) {
      flap(synth, { pitch: 420 + after * 500, after, length: 0.16, loud: 0.5 })
    }
    const pull = { after: 0.95, attack: 0.2, length: 0.08, loud: 0.5 }
    breath(synth, { from: 300, to: 900, ...pull })
  },
  drops(synth) {
    // He itches, far up, and something rolls about in his hat.
    beats(7, 0.6, 0.9).forEach((after, i) =>
      bar(synth, { pitch: vary(520 - i * 30), after, length: 0.05, loud: 0.3 }),
    )
    breath(synth, { from: 500, to: 1300, attack: 0.6, length: 0.1, loud: 0.3 })
  },
  leans(synth) {
    for (const [i, after] of [0, 0.34, 0.66, 0.95].entries()) {
      creak(synth, {
        from: 96 - i * 9,
        to: 68 - i * 7,
        after,
        length: 0.34,
        loud: 0.6,
      })
    }
    grumble(synth, 58, 92, { after: 0.5, length: 0.8, loud: 0.34 })
  },
}

const STRIKES: Readonly<Record<string, (synth: Synth) => void>> = {
  shuts(synth) {
    thump(synth, 62, 0.8, 0.22)
    knock(synth, { pitch: 190, loud: 0.8 })
    jingle(later(synth, 0.05), 3, 0.08)
  },
  grabs(synth) {
    noise(synth, {
      from: 380,
      to: 1200,
      attack: 0.3,
      length: 0.7,
      loud: 0.5,
      q: 0.8,
    })
  },
  drops: (synth) => flap(synth, { pitch: 560, length: 0.12, loud: 0.5 }),
  leans(synth) {
    thump(synth, 44, 0.9, 0.4, 0.05)
    rattle(later(synth, 0.06), 10, 0.3, 240)
  },
}

/** What happens to him, beside his attacks. */
export const fallsOpen = {
  breaks(synth: Synth) {
    bell(synth, { pitch: 523, length: 0.5, loud: 0.3 })
    bell(later(synth, 0.07), { pitch: 784, length: 0.6, loud: 0.26 })
    // And up spring the drawers.
    for (const [i, after] of beats(7, 0.6).entries()) {
      knock(synth, { pitch: 200 + i * 44, after: 0.1 + after, loud: 0.44 })
    }
  },
  covers(synth: Synth) {
    bell(synth, { pitch: 440, length: 0.3, loud: 0.24 })
    flap(synth, { pitch: 500, after: 0.08, length: 0.2, loud: 0.5 })
  },
  gasps(synth: Synth) {
    knock(synth, { pitch: 150, loud: 0.7 })
    breath(synth, { from: 900, to: 300, attack: 0.05, length: 0.5, loud: 0.4 })
  },
  /** A long piece of cloth that is pulled out of somebody's hand, or with it. */
  pulls(synth: Synth) {
    flap(synth, { pitch: 340, length: 0.16, loud: 0.6 })
    flap(synth, { pitch: 620, after: 0.12, length: 0.22, loud: 0.5 })
    boing(synth, { from: 180, to: 520, length: 0.3, loud: 0.34, rate: 22 })
  },
  throws: (synth: Synth) =>
    boing(synth, { from: 130, to: 440, length: 0.34, loud: 0.5, rate: 18 }),
} satisfies Record<string, (synth: Synth) => void>

/** Three hundred years of furniture, with a voice of its own in it. */
export const tallboyar: Partial<FoeVoice> = {
  idle(synth, { beat, attack }) {
    if (attack === "wake" && beat === 1) WINDUPS.wake(synth)
  },
  windup: (synth, attack) => (WINDUPS[attack] ?? WINDUPS.shuts)(synth),
  strike: (synth, attack) => (STRIKES[attack] ?? STRIKES.shuts)(synth),
  rest(synth, { attack }) {
    if (attack === "gasps") grumble(synth, 150, 60, { length: 0.9, loud: 0.34 })
  },
  hit(synth) {
    knock(synth, { pitch: vary(300, 0.1), loud: 0.5 })
    bell(synth, { pitch: vary(1180, 0.03), length: 0.12, loud: 0.1 })
  },
  clang: (synth) => bar(synth, { pitch: 520, length: 0.09, loud: 0.3 }),
  fell(synth) {
    // He sighs, for the first time in three hundred years with nothing left to hold in.
    grumble(synth, 120, 48, { length: 1.6, loud: 0.4 })
  },
}
