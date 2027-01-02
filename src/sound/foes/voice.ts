import type { Synth } from "../synth"

/** What a foe sounds like. What is missing sounds as in `plainVoice`. */
export type FoeVoice = Readonly<{
  /**
   * It waits, or flees with your gold. `beat` counts how often this was heard since
   * it began to: a voice sounds on a few of them only.
   */
  idle?: (
    synth: Synth,
    state: Readonly<{ beat: number; isLaden: boolean; attack: string }>,
  ) => void
  /** The warning. It rises, and lasts about as long as the wind-up. */
  windup: (synth: Synth, attack: string) => void
  strike: (synth: Synth, attack: string) => void
  /** What it does beside its attacks, in the words of its rules. */
  antics?: Readonly<Record<string, (synth: Synth) => void>>
  /**
   * What it is made of. It is heard along with the thump of any blow. `ring` is how far
   * blows in a row have brought it to a fall, from 0 to 1, if it can be brought to one.
   */
  hit: (synth: Synth, state: Readonly<{ ring: number }>) => void
  /** What is heard when it falls, besides what is heard of all. */
  fell?: (synth: Synth) => void
  /** A blow that did nothing, if it can guard itself. */
  clang?: (synth: Synth) => void
  /** It is worn out, and can be hit. It may have rammed a wall just now. */
  rest?: (
    synth: Synth,
    state: Readonly<{ attack: string; hasRammed: boolean }>,
  ) => void
}>
