import type { Synth } from "../synth"

/** What a foe sounds like. What is missing sounds as in `plainVoice`. */
export type FoeVoice = Readonly<{
  /** The warning. It rises, and lasts about as long as the wind-up. */
  windup: (synth: Synth, attack: string) => void
  strike: (synth: Synth, attack: string) => void
  /** What it is made of. It is heard along with the thump of any blow. */
  hit: (synth: Synth) => void
}>
