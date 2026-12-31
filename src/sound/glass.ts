import { pitchOf } from "./scale"
import { type Synth, tone, vary } from "./synth"

/*
 * The castle is of stained glass, so what happens to it sounds a little of glass.
 * It is heard thousands of times: so it is soft, short, in tune, and never the same.
 */

/** No higher than this, or it gets shrill. */
const SHARDS = ["D6", "F6", "G6", "A6", "C7"].map(pitchOf)

/** So many shards of glass clink against each other. */
export const tinkle = (synth: Synth, shards: number, loud: number) => {
  let after = 0.012
  for (let i = 0; i < shards; i += 1) {
    const from = vary(SHARDS[Math.floor(Math.random() * SHARDS.length)], 0.012)
    const clink = { after, attack: 0.003, loud: vary(loud, 0.35) }
    tone(synth, { from, length: vary(0.15, 0.3), ...clink })
    tone(synth, { from: from * 1.52, length: 0.05, ...clink, loud: loud * 0.3 })
    after += vary(0.045, 0.6)
  }
}

/** A wet finger on the rim of a glass, as light comes through a pane. */
export const glow = (
  synth: Synth,
  pitch: number,
  loud: number,
  length = 0.8,
) => {
  // Two that are not quite the same beat slowly against each other.
  for (const from of [pitch, pitch * 1.004]) {
    const shape = { attack: length * 0.45, length, loud: loud / 2 }
    tone(synth, { from, ...shape })
  }
}
