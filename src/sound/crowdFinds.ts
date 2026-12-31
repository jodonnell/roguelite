import type { FindName } from "@/src/sim/finds"
import { FIRST_NOTE } from "@/src/sim/finds/dinnerGong"
import { pitchOf, rising } from "./scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * What the finds sound like that carry a blow on to others.
 */

export const crowdVoices = {
  oneSkittle(synth) {
    // Wood on wood, and it rolls away.
    for (const [i, loud] of [0.34, 0.18, 0.1].entries()) {
      const at = later(synth, i * 0.055)
      bar(at, { pitch: vary(520 + i * 130, 0.12), length: 0.12, loud })
      noise(at, { from: 1900, to: 900, length: 0.03, loud: loud * 0.7 })
    }
  },
  dinnerGong(synth, reach) {
    if (reach >= FIRST_NOTE) {
      // Each one that it comes to answers a note higher.
      const pitch = rising(Math.round(reach - FIRST_NOTE))
      bell(synth, { pitch, length: 0.55, loud: 0.13 })
      return
    }
    const deep = pitchOf("D3")
    for (const [times, loud] of [
      [1, 0.26],
      [1.48, 0.12],
      [2.76, 0.07],
    ]) {
      const wobble = { rate: 5, depth: deep * times * 0.008 }
      tone(synth, {
        from: deep * times,
        attack: 0.006,
        length: 0.9 / times ** 0.5,
        loud,
        wobble,
      })
    }
    noise(synth, { from: 700, to: 260, length: 0.07, loud: 0.16 })
  },
  darningNeedle(synth, reach) {
    if (reach > 0) {
      // In it goes, and the thread after it.
      noise(synth, { from: 3400, to: 5200, length: 0.03, loud: 0.12 })
      noise(later(synth, 0.03), {
        from: 1400,
        to: 3000,
        attack: 0.02,
        length: 0.12,
        loud: 0.1,
      })
      return
    }
    // The thread is plucked.
    const from = vary(pitchOf("G3"), 0.02)
    tone(synth, {
      type: "triangle",
      from: from * 1.12,
      to: from,
      attack: 0.002,
      length: 0.26,
      loud: 0.24,
      wobble: { rate: 19, depth: from * 0.03 },
    })
  },
  prizePumpkin(synth) {
    // Hollow, and then rather wet.
    tone(synth, { from: 230, to: 78, attack: 0.002, length: 0.24, loud: 0.4 })
    noise(synth, { from: 1100, to: 260, q: 0.6, length: 0.2, loud: 0.26 })
    for (const after of [0.09, 0.14, 0.2, 0.27]) {
      bar(synth, { pitch: vary(900, 0.3), length: 0.07, loud: 0.07, after })
    }
  },
} satisfies Partial<Record<FindName, (synth: Synth, reach: number) => void>>
