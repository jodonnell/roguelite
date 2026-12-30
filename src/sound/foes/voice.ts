import type { Synth } from "../synth"

/** What a foe sounds like. What is missing sounds as in `plainVoice`. */
export type FoeVoice = Readonly<{
  /** The warning. It rises, and lasts about as long as the wind-up. */
  windup: (synth: Synth, attack: string) => void
  strike: (synth: Synth, attack: string) => void
  /** What it is made of. It is heard along with the thump of any blow. */
  hit: (synth: Synth) => void
  /** What is heard when it falls, besides what is heard of all. */
  fell?: (synth: Synth) => void
  /** A blow that did nothing, if it can guard itself. */
  clang?: (synth: Synth) => void
  /** It is worn out, and can be hit. It may have rammed a wall just now. */
  rest?: (synth: Synth, hasRammed: boolean) => void
}>
