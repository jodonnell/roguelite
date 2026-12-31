import { MOST_TURNS } from "@/src/sim/heroes/knacks/doorward"
import { tinkle } from "../glass"
import { later, noise, type Synth, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

const wood = (synth: Synth, from: number, loud: number, length: number) => {
  tone(synth, { from, to: from * 0.5, length, loud })
  noise(synth, { from: 700, length: length * 0.6, loud: loud * 0.6 })
}

/** Plain sounds, until the door gets a voice of its own. Each turn is deeper. */
const burst = (turns: number) => (synth: Synth) => {
  wood(synth, 124 - turns * 8, 0.5 + turns * 0.04, 0.3)
  const boards = { length: 0.1, loud: 0.25, cutoff: 1300 }
  tone(synth, { type: "square", from: 260, to: 120, ...boards })
  tinkle(later(synth, 0.05), 2 + turns, 0.05)
}

/** A click of the lock, each higher than the last, and a chime with the fifth. */
const turn = (turns: number) => (synth: Synth) => {
  const from = 420 * 1.15 ** turns
  const click = { length: 0.05, loud: 0.13, cutoff: 2400 }
  tone(synth, { type: "square", from, to: from * 1.2, ...click })
  if (turns < MOST_TURNS) return
  tone(synth, { from: 1320, after: 0.07, length: 0.5, loud: 0.18 })
  tone(synth, { from: 1980, after: 0.13, length: 0.5, loud: 0.12 })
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
  ...eachTurn("turn", turn),
  ...eachTurn("unwind", unwind),
  ...eachTurn("burst", burst),
}
