import { pitchOf } from "../scale"
import { PHRASES } from "./castle"
import { lute, musicBox } from "./instruments"
import { BEATS, noteAt, type Piece } from "./piece"

/** The castle's tune, slowly, on a music box that stands beside the book. */
export const pages: Piece = {
  pace: 0.3,
  phrases: PHRASES,
  parts: [
    {
      name: "music box",
      heard: () => 1,
      play(synth, moment) {
        const note = noteAt(moment.phrase.tune, moment)
        if (note) musicBox(synth, note.pitch, 1.3, 0.11)
      },
    },
    {
      name: "lute",
      heard: () => 1,
      play(synth, { phrase, bar, beat, pace }) {
        // One string after the other, over the whole of the bar.
        if (beat % 2 > 0) return
        const pitch = pitchOf(phrase.chords[bar][beat / 2])
        lute(synth, pitch, pace * (BEATS - beat), 0.07)
      },
    },
  ],
}
