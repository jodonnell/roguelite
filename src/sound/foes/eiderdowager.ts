import { ATTACKS, LAST_SIGN } from "@/src/sim/foes/eiderdowagerAttacks"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, boing, breath, flap, flick, squeak, thump } from "../materials"
import { later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A horn in a feather bed, very offended: one goose, and one a fifth above her. */
export const goose = (synth: Synth, pitch: number, loud: number, after = 0) => {
  for (const high of [1, 1.5]) {
    const from = vary(pitch * high, 0.02)
    const shape = { after, attack: 0.02, hold: 0.05, length: 0.16 }
    const wobble = { rate: 31, depth: from / 22 }
    tone(synth, {
      type: "sawtooth",
      from,
      to: from * 0.86,
      cutoff: 1500,
      wobble,
      loud: loud / high,
      ...shape,
    })
  }
}

const at = (steps: number) => steps / STEPS_PER_SECOND

/** Somebody large takes hold of the air, or of cloth, until it is tight. */
const fills = (
  synth: Synth,
  {
    from,
    to,
    after,
    until,
    loud,
  }: Record<"from" | "to" | "after" | "until" | "loud", number>,
) =>
  breath(synth, {
    from,
    to,
    after: at(after),
    attack: at(until - after) * 0.85,
    length: at(until - after) * 0.15,
    loud,
  })

/** Her crown leaps up, and comes down on her cap: always as long before the blow. */
const lastSign = (synth: Synth, windupSteps: number) => {
  const after = at(windupSteps - LAST_SIGN)
  for (const [i, pitch] of [1976, 2960].entries()) {
    tone(synth, {
      from: pitch,
      after: after + i * 0.012,
      length: 0.2,
      loud: 0.15 / (i + 1),
    })
  }
  flap(synth, { pitch: 900, loud: 0.3, after, length: 0.07 })
}

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  wake(synth) {
    // Linen rustles, somebody yawns, wings are tried.
    for (const after of beats(6, 0.45))
      flick(synth, { pitch: 1300, loud: 0.12, after })
    const yawn = { after: 0.3, attack: 0.2, length: 0.26, loud: 0.17 }
    tone(synth, { type: "sawtooth", from: 220, to: 150, cutoff: 700, ...yawn })
    for (const after of [0.72, 0.86, 0.98]) {
      flap(synth, { pitch: 620, loud: 0.34, after })
    }
  },
  swoop(synth) {
    // Both her wings go up, and all their feathers are spread.
    for (const [i, after] of [6, 20].entries())
      flap(synth, {
        pitch: 420 + i * 130,
        loud: 0.5,
        after: at(after),
        length: 0.15,
      })
    fills(synth, { from: 260, to: 820, after: 12, until: 56, loud: 0.5 })
    goose(synth, 165, 0.13, at(3))
  },
  recoil(synth) {
    // Elastic that is pulled too far: it creaks higher and higher.
    beats(7, at(44), 0.7).forEach((after, i) => {
      const from = 190 + i * 62
      const creak = { after, attack: 0.04, length: 0.11, loud: 0.3 }
      squeak(synth, { from, to: from * 1.22, ...creak })
    })
    goose(synth, 208, 0.16, at(26))
  },
  peck(synth) {
    // She hisses, longer and crosser, and scrapes the floor with a foot.
    const hiss = { from: 2400, to: 4200, q: 0.7, after: at(10) }
    noise(synth, { ...hiss, attack: at(40), length: 0.12, loud: 0.3 })
    for (const after of [30, 44]) {
      noise(synth, {
        from: 500,
        to: 900,
        after: at(after),
        length: 0.11,
        loud: 0.5,
      })
    }
  },
  flop(synth) {
    boing(synth, { from: 130, to: 330, length: at(20), loud: 0.5, rate: 12 })
    flap(synth, { pitch: 560, loud: 0.6, after: at(20), length: 0.12 })
    fills(synth, { from: 300, to: 760, after: 22, until: 46, loud: 0.36 })
  },
  tuck(synth) {
    // She is shaken out, snaps wide open, and is drawn tight.
    fills(synth, { from: 220, to: 520, after: 6, until: 26, loud: 0.45 })
    flap(synth, { pitch: 480, loud: 0.8, after: at(27), length: 0.16 })
    const tight = { after: at(34), attack: at(26), length: 0.1, rate: 9 }
    boing(synth, { from: 110, to: 220, loud: 0.45, ...tight })
  },
  pillows(synth) {
    // She shakes them up.
    for (const [i, after] of [16, 29, 42].entries()) {
      const shake = { after: at(after), loud: 0.62, length: 0.12 }
      flap(synth, { pitch: 480 + i * 80, ...shake })
      tone(synth, { from: 130, to: 90, ...shake, loud: 0.3 })
    }
  },
  honk(synth) {
    // All the air that there is goes into her.
    fills(synth, { from: 240, to: 1100, after: 8, until: 52, loud: 0.62 })
    const gurgle = { after: at(24), attack: 0.2, length: 0.2, loud: 0.12 }
    tone(synth, {
      type: "sawtooth",
      from: 120,
      to: 240,
      cutoff: 600,
      ...gurgle,
    })
  },
  leak(synth) {
    // Gulp by gulp, and then she creaks at all seams.
    for (const [i, after] of [10, 22, 34].entries()) {
      const gulp = { after: at(after), attack: 0.03, length: 0.13 }
      tone(synth, { from: 130 + i * 40, to: 290 + i * 70, loud: 0.4, ...gulp })
    }
    const out = { after: at(40), attack: at(18), length: 0.1, loud: 0.3 }
    squeak(synth, { from: 420, to: 1050, ...out })
  },
}

const STRIKES: Readonly<Record<string, (synth: Synth) => void>> = {
  swoop(synth) {
    // A sheet that is snapped in the wind.
    noise(synth, {
      from: 420,
      to: 1100,
      attack: 0.12,
      length: 0.24,
      loud: 0.46,
      q: 0.8,
    })
    flap(synth, { pitch: 1300, loud: 0.42, after: 0.22 })
  },
  recoil(synth) {
    boing(synth, { from: 620, to: 130, length: 0.4, loud: 0.5, rate: 21 })
    goose(synth, 294, 0.3, 0.08)
    noise(synth, { from: 1100, to: 420, attack: 0.05, length: 0.3, loud: 0.4 })
  },
  peck(synth) {
    // Her feet slap along the boards, and then her beak is in one of them.
    for (const after of beats(5, 0.36)) {
      flap(synth, { pitch: 760, loud: 0.36, after, length: 0.07 })
    }
    thump(later(synth, 0.4), 150, 0.6, 0.12, 0.02)
  },
  flop: (synth) => {
    thump(later(synth, 0.14), 62, 0.6, 0.24, 0.06)
    flap(synth, { pitch: 700, loud: 0.5, after: 0.14, length: 0.14 })
  },
  tuck(synth) {
    thump(later(synth, 0.16), 44, 0.72, 0.3, 0.1)
    noise(synth, {
      filter: "lowpass",
      from: 700,
      to: 200,
      after: 0.16,
      length: 0.26,
      loud: 0.46,
    })
  },
  pillows: (synth) => flap(synth, { pitch: 420, loud: 0.62, length: 0.17 }),
  honk(synth) {
    goose(synth, 262, 0.34)
    goose(synth, 233, 0.3, 0.24)
  },
  leak(synth) {
    const wobble = { rate: 26, depth: 44 }
    const rude = { attack: 0.03, hold: 0.3, length: 0.5, loud: 0.2 }
    tone(synth, {
      type: "sawtooth",
      from: 260,
      to: 150,
      cutoff: 1100,
      wobble,
      ...rude,
    })
  },
}

/** The best quilt of the castle, which was four hundred geese once. */
export const eiderdowager: Partial<FoeVoice> = {
  idle(synth, { beat, attack }) {
    if (attack === "wake" && beat === 1) WINDUPS.wake(synth)
  },
  windup(synth, attack) {
    const known = WINDUPS[attack] ? attack : "swoop"
    WINDUPS[known](synth)
    lastSign(synth, ATTACKS[known].windupSteps)
  },
  strike: (synth, attack) => (STRIKES[attack] ?? STRIKES.swoop)(synth),
  hit(synth) {
    noise(synth, {
      filter: "lowpass",
      from: vary(1000, 0.12),
      length: 0.13,
      loud: 0.6,
    })
    tone(synth, { from: 150, to: 96, length: 0.1, loud: 0.3 })
  },
  fell(synth) {
    // One honk that turns into many, and goes away over the fields.
    goose(synth, 196, 0.3, 0.15)
    noise(synth, { from: 900, to: 260, after: 0.8, length: 0.3, loud: 0.5 })
    for (let i = 0; i < 13; i += 1) {
      const after = 0.84 + i * vary(0.17, 0.2)
      goose(synth, vary(262 + i * 7, 0.12), 0.2 * (1 - i / 14), after)
    }
  },
}
