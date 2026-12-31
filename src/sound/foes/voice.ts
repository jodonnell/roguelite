import type { Synth } from "../synth"

/** What a foe sounds like. What is missing sounds as in `plainVoice`. */
export type FoeVoice = Readonly<{
  /**
   * It waits, or flees with your gold. `beat` counts how often this was heard since
   * it began to: a voice sounds on a few of them only.
   */
  idle?: (synth: Synth, state: { beat: number; isLaden: boolean }) => void
  /** The warning. It rises, and lasts about as long as the wind-up. */
  windup: (synth: Synth, attack: string) => void
  strike: (synth: Synth, attack: string) => void
  /** What it is made of. It is heard along with the thump of any blow. */
  hit: (synth: Synth) => void
  /** What is heard when it falls, besides what is heard of all. */
  fell?: (synth: Synth) => void
  /** A boss wakes as the hero comes in, besides what is heard of any boss. */
  wakes?: (synth: Synth) => void
  /** It comes down heavily, or runs into something, if not as stone does. */
  thud?: (synth: Synth, attack: string) => void
  /** A blow that did nothing, if it can guard itself. */
  clang?: (synth: Synth) => void
  /** It is worn out, and can be hit. It may have rammed a wall just now. */
  rest?: (
    synth: Synth,
    state: Readonly<{ attack: string; hasRammed: boolean }>,
  ) => void
}>
