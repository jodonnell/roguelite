import { type Synth, tone, vary } from "../synth"

/** A sound for each `what` of the "knack" events of a hero. */
export type KnackSounds = Readonly<
  Record<string, ((synth: Synth, force: number) => void) | undefined>
>

/** What is heard of anything that has no sound of its own yet. */
export const plain = (synth: Synth, force: number) => {
  const from = vary(440)
  const shape = { length: 0.1 + 0.2 * force, loud: 0.12 + 0.2 * force }
  tone(synth, { type: "triangle", from, to: from * 1.3, ...shape })
}
