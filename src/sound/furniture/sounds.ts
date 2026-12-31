import type { Synth } from "../synth"

/** A sound for each "piece word" that furniture tells of itself. */
export type Sounds = Readonly<Record<string, (synth: Synth) => void>>
