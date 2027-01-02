import { AIMS, PULLS } from "@/src/sim/foes/tapewyrm"
import { beats, boing, breath, click, creak, flick, thump } from "../materials"
import { bar, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** When each of these is heard, in seconds after its wind-up has begun. */
const at = (step: number) => step / 60

/** The last sign of both its wind-ups: it breathes in, and its thimble rings. */
const lastSign = (synth: Synth, step: number) => {
  const after = at(step)
  breath(synth, {
    from: 500,
    to: 1500,
    after,
    attack: 0.14,
    length: 0.05,
    loud: 0.32,
  })
  bar(synth, { pitch: 988, after, length: 0.2, loud: 0.34 })
}

/** A tape measure that crawls: it winds itself up one notch after the other. */
export const tapewyrm: Partial<FoeVoice> = {
  windup(synth, attack) {
    if (attack === "reel") {
      // The tape is taut, and hums ever higher. Then its tail end goes up.
      const { digs, heaves, heaved, tells } = PULLS
      click(synth, { pitch: 900, loud: 0.24, length: 0.04 })
      const wobble = { rate: 42, depth: 26 }
      const hum = { after: at(digs), attack: at(tells - digs), length: 0.1 }
      tone(synth, {
        type: "triangle",
        from: 220,
        to: 740,
        loud: 0.26,
        wobble,
        ...hum,
      })
      creak(synth, {
        from: 120,
        to: 300,
        after: at(heaves),
        attack: at(heaved - heaves),
        length: 0.08,
        loud: 0.42,
      })
      lastSign(synth, tells)
      return
    }
    // It starts, and its back goes up in even notches, each a little higher.
    const { gathers, arched, tells } = AIMS
    bar(synth, { pitch: 784, after: 0.01, length: 0.08, loud: 0.18 })
    beats(9, at(arched - gathers)).forEach((after, i) => {
      const when = at(gathers) + after
      click(synth, {
        pitch: 420 * 1.1 ** i,
        loud: 0.28,
        after: when,
        length: 0.035,
      })
      flick(synth, { pitch: 1700, loud: 0.1, after: when + 0.02 })
    })
    // Then the tape goes through it, twice, and a little faster.
    for (const [from, to] of [
      [arched - 6, arched + 8],
      [tells - 13, tells],
    ]) {
      creak(synth, {
        from: 130,
        to: 250,
        after: at(from),
        attack: at(to - from),
        length: 0.05,
        loud: 0.36,
      })
    }
    lastSign(synth, tells)
  },
  strike(synth, attack) {
    if (attack === "reel") {
      noise(synth, {
        from: 900,
        to: 2200,
        attack: 0.05,
        length: 0.26,
        loud: 0.34,
      })
      boing(synth, { from: 440, to: 660, length: 0.25, loud: 0.2, rate: 30 })
      return
    }
    // Its back slaps down, and steel runs out of its case.
    thump(synth, 96, 0.32, 0.12, 0.2)
    const out = { attack: 0.03, hold: 0.08, length: 0.14 }
    noise(synth, { from: 1100, to: 2700, q: 3, loud: 0.3, ...out })
    tone(synth, {
      type: "sawtooth",
      from: 180,
      to: 420,
      cutoff: 1200,
      loud: 0.14,
      ...out,
    })
  },
  rest(synth, { attack }) {
    if (attack === "snapped") return
    if (attack === "reel") {
      // It has run into the wall, one roll after the other.
      thump(synth, 84, 0.42, 0.16, 0.24)
      beats(5, 0.2).forEach((after, i) =>
        click(synth, { pitch: 460 - i * 50, loud: 0.2, after: 0.03 + after }),
      )
    }
    // And it is out of breath, like a pair of bellows.
    for (const after of [0.4, 0.84]) {
      breath(synth, { from: 620, to: 300, after, attack: 0.12, loud: 0.16 })
    }
  },
  hit(synth) {
    click(synth, { pitch: vary(700, 0.08), loud: 0.36, length: 0.05 })
    noise(synth, { from: 1300, length: 0.06, loud: 0.26 })
  },
  fell: (synth) =>
    boing(synth, { from: 500, to: 170, after: 0.05, length: 0.4, loud: 0.2 }),
  antics: {
    /** It has hold of the wall. */
    hooks(synth) {
      click(synth, { pitch: 1100, loud: 0.26, length: 0.04 })
      boing(synth, { from: 392, to: 440, length: 0.22, loud: 0.17, rate: 28 })
    },
    snaps(synth) {
      noise(synth, {
        from: 1700,
        q: 0.6,
        attack: 0.001,
        length: 0.05,
        loud: 0.5,
      })
      boing(synth, { from: 700, to: 200, length: 0.3, loud: 0.3, rate: 24 })
    },
  },
}
