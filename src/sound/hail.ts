import { pitchOf } from "./scale"
import { bell, later, noise, type Synth, tone } from "./synth"

/** A short flourish, a little too grand, for whoever lifts its crown. */
export const playHail = (synth: Synth) => {
  const notes = [
    { note: "D5", after: 0, length: 0.1 },
    { note: "D5", after: 0.11, length: 0.08 },
    { note: "A5", after: 0.2, length: 0.34 },
  ]
  for (const { note, ...when } of notes) {
    const from = pitchOf(note) * 0.98
    const horn = { from, to: pitchOf(note), ...when }
    tone(synth, { type: "sawtooth", ...horn, loud: 0.09, cutoff: 1900 })
    tone(synth, { type: "triangle", ...horn, loud: 0.13 })
  }
  // The last breath of it goes astray, and the crown clinks.
  tone(later(synth, 0.55), { from: 330, to: 250, length: 0.12, loud: 0.07 })
  noise(later(synth, 0.55), { from: 900, to: 500, length: 0.08, loud: 0.05 })
  bell(synth, { pitch: pitchOf("A6"), after: 0.3, length: 0.6, loud: 0.07 })
}
