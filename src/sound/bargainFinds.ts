import type { FindName } from "@/src/sim/finds"
import { glow } from "./glass"
import { pitchOf, rising } from "./scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * What the finds sound like that are a bargain: one hears what they cost.
 */

/** A coin on a counter. */
const chink = (synth: Synth, loud: number) => {
  const pitch = vary(2350, 0.05)
  bell(synth, { pitch, length: 0.16, loud })
  bell(synth, {
    pitch: pitch * 1.34,
    length: 0.1,
    loud: loud * 0.6,
    after: 0.02,
  })
}

export const bargainVoices = {
  shopkeepersThumb(synth) {
    // Two coins on the counter, and the drawer shuts.
    chink(synth, 0.1)
    chink(later(synth, 0.06), 0.08)
    noise(synth, { from: 420, to: 240, after: 0.11, length: 0.05, loud: 0.2 })
  },
  unclesSavings(synth, reach) {
    if (reach === 0) {
      // Up it goes: cloth and air, and what is in it slides.
      const air = { q: 0.8, attack: 0.12 }
      noise(synth, { from: 260, to: 900, ...air, length: 0.32, loud: 0.2 })
      noise(synth, { from: 5200, ...air, length: 0.2, loud: 0.05 })
      return
    }
    if (reach > 1) {
      tone(synth, {
        from: 130,
        to: 48,
        attack: 0.002,
        length: 0.24,
        loud: 0.42,
      })
      noise(synth, { from: 900, to: 260, length: 0.12, loud: 0.22 })
    }
    // Spilled, or only shaken.
    const coins = reach > 1 ? 3 : 7
    for (let i = 0; i < coins; i += 1)
      chink(later(synth, vary(0.03 + i * 0.05, 0.3)), 0.07)
  },
  leakyBottle(synth, reach) {
    if (reach === 0) {
      // A drop, into a puddle.
      tone(synth, {
        from: 620,
        to: 1250,
        attack: 0.004,
        length: 0.07,
        loud: 0.14,
      })
      return
    }
    glow(synth, pitchOf("A4"), 0.09, 0.35)
    tone(synth, { from: 240, to: 420, attack: 0.02, length: 0.12, loud: 0.13 })
  },
  tickingParcel(synth, reach) {
    if (reach < 10) {
      // Three knocks, each higher than the last.
      const pitch = rising(reach * 2)
      bar(synth, { pitch, length: 0.14, loud: 0.3 })
      noise(synth, { from: 3200, length: 0.02, loud: 0.24 })
      return
    }
    tone(synth, { from: 190, to: 42, attack: 0.002, length: 0.42, loud: 0.5 })
    noise(synth, {
      from: 1700,
      to: 260,
      q: 0.6,
      attack: 0.004,
      length: 0.4,
      loud: 0.32,
    })
    for (const [i, note] of ["D5", "A5", "D6"].entries()) {
      bell(synth, {
        pitch: pitchOf(note),
        length: 0.5,
        loud: 0.08,
        after: 0.03 + i * 0.04,
      })
    }
  },
} satisfies Partial<Record<FindName, (synth: Synth, reach: number) => void>>
