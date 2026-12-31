import { tone, vary } from "../synth"
import type { Cry } from "./cry"

/** A short "oh!", and the whole hive is up in arms. */
export const beekeeper: Cry = (synth) => {
  const from = vary(480)
  const oh = { attack: 0.02, length: 0.2, loud: 0.3, cutoff: 1500 }
  tone(synth, { type: "sawtooth", from, to: from * 0.7, ...oh })
  for (const [i, pitch] of [190, 214, 238].entries()) {
    const hum = { after: 0.06 + i * 0.03, attack: 0.05, length: 0.34 }
    const loud = { loud: 0.09, cutoff: 1200 }
    const buzz = { from: vary(pitch), to: pitch * 1.4, ...hum, ...loud }
    tone(synth, { type: "sawtooth", ...buzz })
  }
}
