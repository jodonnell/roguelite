import { tinkle } from "./glass"
import { beats, breath, chime, creak, thump } from "./materials"
import { pitchOf } from "./scale"
import { bar, bell, later, type Synth } from "./synth"

/* What is heard between two parts of the castle. */

export const descentSounds = {
  /** Old stone gives way to a stair of notes, and light comes in at the top of it. */
  wayOpened(synth: Synth) {
    thump(synth, 55, 0.5, 0.3, 0.4)
    creak(synth, { from: 98, to: 196, attack: 0.5, length: 0.3, loud: 0.3 })
    breath(synth, { from: 300, to: 1900, attack: 0.7, length: 0.7, loud: 0.4 })
    const notes = ["D4", "F4", "A4", "D5", "F5", "A5", "D6"] as const
    beats(notes.length, 0.8).forEach((after, i) =>
      bar(synth, {
        pitch: pitchOf(notes[i]),
        after: 0.25 + after,
        length: 0.6,
        loud: 0.22,
      }),
    )
    chime(later(synth, 1.1), pitchOf("D6"), 0.3, 1.8)
    bell(synth, { pitch: 294, after: 1.1, length: 1.8, loud: 0.24 })
    tinkle(later(synth, 1.2), 6, 0.09)
  },
}
