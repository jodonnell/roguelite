import type { GameEvent } from "@/src/sim/events"
import { chime, jingle, thump } from "./materials"
import { pitchOf } from "./scale"
import { later, type Synth, tone } from "./synth"

/* A promise that is kept: a small tune that is soon known, and the coins that it pays. */

type What = Extract<GameEvent, { type: "vow" }>["what"]

/** Up to the top and home again, and when each of them comes. */
const TUNE = [
  ["D5", 0],
  ["G5", 0.14],
  ["Bb5", 0.28],
  ["D6", 0.42],
  ["G5", 0.72],
] as const
/** What it rests on. */
const UNDER = ["G3", "D4", "Bb4"] as const

const SOUNDS: Readonly<Record<What, (synth: Synth) => void>> = {
  /** There is enough gold, and the rest of the tune is still to come. */
  enough(synth) {
    for (const [note, after] of TUNE.slice(0, 2))
      chime(later(synth, after), pitchOf(note), 0.16, 0.6)
    jingle(later(synth, 0.3), 4, 0.07)
  },
  kept(synth) {
    thump(synth, 90, 0.16, 0.3)
    for (const [note, after] of TUNE)
      chime(later(synth, 0.05 + after), pitchOf(note), 0.2, 1.1)
    for (const note of UNDER)
      tone(later(synth, 0.05), {
        type: "triangle",
        from: pitchOf(note),
        attack: 0.12,
        length: 1.3,
        loud: 0.07,
      })
    jingle(later(synth, 0.9), 9, 0.09, 0.05)
  },
}

export const playVow = (synth: Synth, what: What) => SOUNDS[what](synth)
