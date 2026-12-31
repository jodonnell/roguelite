import type { Cue } from "../cues"
import type { Synth } from "../synth"

/** How some of what happens sounds. What is missing everywhere is silent. */
export type Sounds = Readonly<{
  [Type in Cue["type"]]?: (
    synth: Synth,
    cue: Extract<Cue, { type: Type }>,
  ) => void
}>

/** What is heard again and again is louder or softer by this each time. */
export const LOUD_VARIES = 0.18
