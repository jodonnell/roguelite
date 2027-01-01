import { noise, type Synth, tone, vary } from "../synth"
import type { WeaponVoice } from "./weapon"

/** Air out of old leather: a wheeze, and the kettle note that gave it its name. */
const wheeze = (synth: Synth, loud: number, after = 0) => {
  const from = vary(620, 0.08)
  noise(synth, {
    from,
    to: 1500,
    q: 0.9,
    after,
    attack: 0.05,
    length: 0.26,
    loud,
  })
  const sung = { type: "triangle", after: after + 0.05, attack: 0.06 } as const
  tone(synth, { from: 523, to: 587, length: 0.3, loud: loud * 0.5, ...sung })
}

export const smoker: WeaponVoice = {
  swing(synth, { windupSeconds }) {
    const after = Math.max(0, windupSeconds - 0.05)
    noise(synth, {
      from: vary(340, 0.1),
      to: 620,
      after,
      attack: 0.04,
      length: 0.1,
      loud: 0.5,
    })
  },
  hit(synth) {
    noise(synth, { from: 900, q: 1.4, length: 0.08, loud: 0.4 })
    tone(synth, { from: 260, to: 150, length: 0.1, loud: 0.5 })
  },
  taken: (synth) => wheeze(synth, 0.4),
  crafts: { puffs: (synth) => wheeze(synth, 0.34) },
}
