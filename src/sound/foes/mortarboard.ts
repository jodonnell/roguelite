import { HAULS_AT, THUDS, WINDUP_STEPS } from "@/src/sim/foes/mortarboard"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, creak, flap, knock } from "../materials"
import { noise, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

const HAULS = HAULS_AT / STEPS_PER_SECOND
const LAST = (WINDUP_STEPS - 10) / STEPS_PER_SECOND
const LANDS = THUDS / STEPS_PER_SECOND

/**
 * Stone on stone: it grinds round twice, and then the pestle is hauled out with a scrape that
 * rises. The last of it is a small cough, as before a lecture.
 */
export const mortarboard: Partial<FoeVoice> = {
  windup(synth) {
    for (const after of [0, 0.11]) {
      const grinds = { after, attack: 0.04, length: 0.08, loud: 0.3 }
      noise(synth, { from: 520, to: 300, q: 2.4, ...grinds })
    }
    const haul = { after: HAULS, attack: 0.2, length: 0.16 }
    creak(synth, { from: 130, to: 330, loud: 0.3, ...haul })
    tone(synth, { type: "triangle", from: 150, to: 420, loud: 0.2, ...haul })
    for (const [i, after] of beats(4, 0.34, 1.3).entries())
      knock(synth, { pitch: 300 + i * 46, loud: 0.1, after: HAULS + after })
    const cough = { attack: 0.01, length: 0.05, loud: 0.3 }
    noise(synth, { from: 900, to: 600, q: 3, after: LAST, ...cough })
  },
  strike(synth) {
    // The thud of a small gun, a whoosh up, and a cap in the air.
    const thud = { after: LANDS, length: 0.24 }
    tone(synth, { from: 190, to: 48, loud: 0.46, ...thud })
    noise(synth, { filter: "lowpass", from: 800, loud: 0.3, ...thud })
    noise(synth, {
      from: 500,
      to: 2100,
      after: LANDS + 0.05,
      attack: 0.05,
      length: 0.2,
      loud: 0.16,
    })
    flap(synth, { pitch: 900, loud: 0.14, after: LANDS + 0.16 })
  },
  hit(synth) {
    knock(synth, { pitch: vary(360, 0.05), loud: 0.34, length: 0.12 })
    knock(synth, { pitch: vary(540, 0.05), loud: 0.16, after: 0.06 })
  },
  rest: (synth) => flap(synth, { pitch: 480, loud: 0.16, after: 0.45 }),
}
