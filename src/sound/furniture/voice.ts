import type { Synth } from "../synth"

/** What a piece of furniture has told, and how often it has told the same. */
type Told = Readonly<{
  /** How often this was told before by pieces of this kind in this room. */
  nth: number
  /** How fast the hero goes up or down just then, as it may have thrown it. */
  throws: number
}>

/** What a piece of furniture sounds like. */
export type FurnitureVoice = Readonly<{
  /** By the words in which the rules tell what it did. */
  told: Readonly<Record<string, (synth: Synth, told: Told) => void>>
  /** One bit of what it goes on doing. `going.ts` says when these come. */
  goes?: (synth: Synth, going: Readonly<{ state: string; bit: number }>) => void
}>
