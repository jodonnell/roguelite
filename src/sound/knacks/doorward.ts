import { MOST_TURNS } from "@/src/sim/heroes/knacks/door/wind"
import { tinkle } from "../glass"
import { later, noise, type Synth, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

const wood = (synth: Synth, from: number, loud: number, length: number) => {
  tone(synth, { from, to: from * 0.5, length, loud })
  noise(synth, { from: 700, length: length * 0.6, loud: loud * 0.6 })
}

/** What is felt in the floor more than heard. */
const boom = (synth: Synth, loud: number) => {
  tone(synth, { from: 74, to: 36, attack: 0.008, length: 0.36, loud })
}

/** A door that is thrown open: each turn makes it deeper. */
const burst = (turns: number) => (synth: Synth) => {
  wood(synth, 124 - turns * 14, 0.5 + turns * 0.07, 0.3)
  boom(synth, 0.16 * turns)
  const boards = { length: 0.1, loud: 0.25, cutoff: 1300 }
  tone(synth, { type: "square", from: 260, to: 120, ...boards })
  tinkle(later(synth, 0.05), 2 + turns * 2, 0.05)
}

/** A click of the lock, each higher than the last. With the last it is ready. */
const turn = (turns: number) => (synth: Synth) => {
  const from = 400 * 1.28 ** turns
  const click = { length: 0.05, loud: 0.13, cutoff: 2400 }
  tone(synth, { type: "square", from, to: from * 1.2, ...click })
}

/** The spring lets go: as many clicks as there were turns, going down. */
const unwind = (turns: number) => (synth: Synth) => {
  for (let i = 0; i < turns; i += 1) {
    const from = 700 * 0.82 ** i
    const click = { after: 0.1 + i * 0.045, length: 0.04, loud: 0.12 }
    tone(synth, {
      type: "square",
      from,
      to: from * 0.8,
      cutoff: 1800,
      ...click,
    })
  }
}

const eachTurn = (what: string, soundOf: (turns: number) => KnackSounds[""]) =>
  Object.fromEntries(
    Array.from({ length: MOST_TURNS + 1 }, (_, turns) => [
      `${what} ${turns}`,
      soundOf(turns),
    ]),
  )

export const doorward: KnackSounds = {
  "set down"(synth) {
    wood(synth, vary(190), 0.34, 0.1)
    const latch = { after: 0.07, length: 0.04, loud: 0.16, cutoff: 1800 }
    tone(synth, { type: "square", from: 620, to: 420, ...latch })
  },
  leave(synth) {
    noise(synth, { from: 1400, to: 500, length: 0.09, loud: 0.12 })
  },
  knock(synth) {
    wood(synth, vary(210), 0.26, 0.07)
    wood(later(synth, 0.09), vary(210), 0.2, 0.07)
  },
  // Hinges, and a gust: in with you.
  "let in"(synth) {
    const creak = { length: 0.13, loud: 0.1, cutoff: 1500 }
    tone(synth, { type: "sawtooth", from: 260, to: 480, ...creak })
    noise(synth, { from: 500, to: 1500, length: 0.14, loud: 0.18 })
  },
  // And good evening.
  "let out"(synth) {
    wood(later(synth, 0.08), vary(150), 0.4, 0.12)
  },
  back(synth) {
    wood(synth, vary(120), 0.5, 0.14)
    wood(later(synth, 0.07), vary(170), 0.2, 0.06)
  },
  // Old hinges, higher and higher: get away from there.
  creak(synth) {
    const hinge = { type: "sawtooth", loud: 0.12, cutoff: 1700 } as const
    tone(synth, { ...hinge, from: 190, to: 330, length: 0.13 })
    const more = { after: 0.12, length: 0.13 }
    tone(synth, { ...hinge, from: 300, to: 620, ...more })
  },
  slam(synth) {
    wood(synth, vary(96), 0.62, 0.22)
    boom(synth, 0.5)
    // The iron of the bands rings on after the boards.
    const iron = { type: "triangle", length: 0.34, cutoff: 2600 } as const
    tone(synth, { ...iron, from: vary(612), to: 596, loud: 0.1 })
    noise(synth, { from: 1800, to: 300, length: 0.16, loud: 0.3 })
    const rattle = { after: 0.07, length: 0.05, loud: 0.12, cutoff: 2000 }
    tone(synth, { type: "square", from: 480, to: 360, ...rattle })
  },
  sledge(synth) {
    wood(synth, 160, 0.3, 0.08)
    noise(synth, { from: 300, to: 900, length: 0.7, loud: 0.16 })
  },
  bowl(synth) {
    for (const [i, from] of [330, 280, 390].entries()) {
      wood(later(synth, i * 0.035), vary(from), 0.26, 0.07)
    }
  },
  bump(synth) {
    wood(synth, 90, 0.6, 0.2)
    tinkle(later(synth, 0.08), 3, 0.06)
  },
  // Round it goes, and all the air of the room with it.
  spin(synth) {
    const gust = { attack: 0.08, length: 0.28, loud: 0.26 }
    noise(synth, { from: 350, to: 1500, ...gust })
    wood(later(synth, 0.02), vary(130), 0.4, 0.12)
  },
  // Here! And it gets up, and comes, with all its hinges.
  come(synth) {
    const gust = { attack: 0.05, length: 0.36, loud: 0.24 }
    noise(synth, { from: 300, to: 1700, ...gust })
    const hinge = { type: "sawtooth", loud: 0.09, cutoff: 1500 } as const
    tone(synth, { ...hinge, from: 170, to: 420, length: 0.3 })
  },
  stand(synth) {
    wood(synth, vary(128), 0.5, 0.15)
    const latch = { after: 0.08, length: 0.04, loud: 0.15, cutoff: 1900 }
    tone(synth, { type: "square", from: 560, to: 400, ...latch })
  },
  // It is there before he has looked down.
  under(synth) {
    wood(synth, vary(210), 0.34, 0.09)
    noise(synth, { from: 1600, to: 400, length: 0.14, loud: 0.2 })
  },
  // Return to sender.
  return(synth) {
    wood(synth, vary(260), 0.4, 0.08)
    tone(synth, { from: 480, to: 980, length: 0.14, loud: 0.2 })
  },
  // One leaf, and the other.
  clap(synth) {
    wood(synth, vary(140), 0.5, 0.1)
    wood(later(synth, 0.06), vary(112), 0.6, 0.16)
  },
  // Pop.
  cork(synth) {
    const pop = { length: 0.07, loud: 0.5 }
    tone(synth, { from: 300, to: 860, ...pop })
    wood(later(synth, 0.03), vary(190), 0.4, 0.1)
  },
  shove(synth) {
    wood(synth, vary(150), 0.36, 0.1)
    noise(synth, { from: 260, to: 700, length: 0.4, loud: 0.16 })
  },
  // Whee.
  fling(synth) {
    tone(synth, { from: 210, to: 620, attack: 0.02, length: 0.3, loud: 0.2 })
  },
  thud(synth) {
    wood(synth, vary(78), 0.6, 0.18)
    noise(synth, { from: 900, to: 240, length: 0.12, loud: 0.24 })
  },
  // In, and the key is turned.
  "lock up"(synth) {
    wood(synth, vary(170), 0.34, 0.09)
    for (const after of [0.1, 0.16]) {
      const click = { length: 0.035, loud: 0.15, cutoff: 2200 }
      tone(synth, { type: "square", from: 540, to: 700, after, ...click })
    }
  },
  // Somebody wants out. Three fists on the boards.
  rattle(synth) {
    for (let i = 0; i < 3; i += 1) {
      wood(later(synth, i * 0.07), vary(230), 0.3, 0.06)
    }
  },
  "break out"(synth) {
    wood(synth, vary(100), 0.6, 0.22)
    tinkle(later(synth, 0.04), 5, 0.07)
  },
  ...eachTurn("turn", turn),
  ...eachTurn("unwind", unwind),
  ...eachTurn("burst", burst),
}
