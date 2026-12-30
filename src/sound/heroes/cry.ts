import type { Synth } from "../synth"

/** What is heard of a hero when it is hurt, along with the blow itself. */
export type Cry = (synth: Synth) => void
