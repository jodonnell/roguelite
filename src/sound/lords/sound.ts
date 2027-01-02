import type { LordName } from "@/src/sim/lords"
import type { ShotOf } from "@/src/sim/lords/shots"
import type { LordPiece } from "../music/lords"
import type { Synth } from "../synth"

/*
 * What the rest of the sound asks about a lord. Its voice, in its fight, is in
 * `src/sound/foes/`.
 */

/**
 * What is heard of a lord through its great door, now and then and quietly, and how
 * that door opens. A door takes away all that is high: so these are dull.
 */
export type Door = Readonly<{
  /**
   * How loud it is made so that all are about as loud: low ones are heard less. They
   * stay behind the music, and are heard over it.
   */
  evened: number
  /** `beat` counts how often it was heard, so that it isn't always the same. */
  through: (synth: Synth, beat: number) => void
  /** What is heard of it once the door gives way. */
  opens: (synth: Synth) => void
}>

export type LordSound<L extends LordName> = Readonly<{
  /** To which piece it is fought, if not to that of the Tollcrab. */
  piece?: LordPiece
  /** By attack. This was measured: see `levels.ts`. */
  warnings?: Readonly<Record<string, number>>
  /** One of a pair is enough. */
  door?: Door
  /** What is heard of what only it throws, when that is over or meets a wall. */
  shots: Readonly<Record<ShotOf<L>, (synth: Synth) => void>>
}>
