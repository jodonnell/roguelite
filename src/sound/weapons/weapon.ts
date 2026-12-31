import type { Synth } from "../synth"

/** What a weapon that was found sounds like. */
export type WeaponVoice = Readonly<{
  /** `windupSeconds` go by until it can hit: that is where it is loudest. */
  swing: (synth: Synth, state: Readonly<{ windupSeconds: number }>) => void
  /** Heard along with the thump of a blow, and with what the foe is made of. */
  hit: (synth: Synth, state: Readonly<{ streak: number }>) => void
  /** Drawn from the ground: the first that is heard of it, so it says who it is. */
  taken: (synth: Synth) => void
  /** What only it does, by the word of the "craft" event, from 0 to 1 strongly. */
  crafts?: Readonly<Record<string, (synth: Synth, force: number) => void>>
}>
