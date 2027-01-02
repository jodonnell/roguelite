import { beats, boing, breath, flap, flick, squeak, thump } from "../materials"
import { later, noise, slower, type Synth, tone, vary } from "../synth"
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

/** Thread that is drawn through cloth, a stitch at a time. */
const stitches = (
  synth: Synth,
  times: readonly number[],
  from: number,
  up: number,
) =>
  times.forEach((after, i) => {
    const pull = { after, attack: 0.07, length: 0.05, loud: 0.62, q: 3 }
    const pitch = from + i * up
    noise(synth, { from: pitch, to: pitch * 1.7, ...pull })
    tone(synth, { from: pitch / 3, to: pitch / 2, ...pull, loud: 0.16 })
  })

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
  swoop: (synth) => stitches(synth, [0, 0.25, 0.52], 520, 190),
  recoil(synth) {
    // Elastic that is pulled too far: it creaks higher and higher.
    beats(7, 0.54, 0.7).forEach((after, i) => {
      const from = 190 + i * 62
      const creak = { after, attack: 0.03, length: 0.09, loud: 0.3 }
      squeak(synth, { from, to: from * 1.22, ...creak })
    })
    goose(synth, 208, 0.16, 0.38)
  },
  quills(synth) {
    // A deck of cards, over a cluck that gets cross.
    const cluck = { attack: 0.5, length: 0.1, loud: 0.42 }
    const wobble = { rate: 13, depth: 24 }
    tone(synth, { type: "triangle", from: 175, to: 294, wobble, ...cluck })
    beats(15, 0.57, 0.8).forEach((after, i) =>
      flick(synth, { pitch: 900 + i * 95, loud: 0.42, after }),
    )
  },
  tuck(synth) {
    breath(synth, {
      from: 240,
      to: 620,
      attack: 0.55,
      length: 0.06,
      loud: 0.62,
    })
    const springs = { attack: 0.45, length: 0.2, rate: 9 }
    boing(synth, { from: 110, to: 220, loud: 0.5, ...springs })
  },
  pillows(synth) {
    // She shakes them up.
    for (const after of [0, 0.17, 0.34]) {
      flap(synth, { pitch: 480 + after * 500, loud: 0.62, after, length: 0.1 })
      tone(synth, { from: 130, to: 90, after, length: 0.08, loud: 0.3 })
    }
    squeak(synth, {
      from: 300,
      to: 420,
      after: 0.4,
      attack: 0.06,
      length: 0.07,
      loud: 0.17,
    })
  },
  hem: (synth) => stitches(synth, [0, 0.13, 0.26, 0.39, 0.52], 760, 60),
  honk(synth) {
    for (const [i, after] of [0, 0.2, 0.37].entries()) {
      goose(synth, 175 + i * 30, 0.17 + i * 0.03, after)
    }
  },
  moult(synth) {
    // Pearls on a string that shivers.
    beats(11, 0.55).forEach((after, i) => {
      const from = vary(i % 2 ? 880 : 1046, 0.03)
      tone(synth, { type: "triangle", from, after, length: 0.05, loud: 0.17 })
    })
  },
  leak(synth) {
    stitches(synth, [0, 0.17], 620, 60)
    const out = { after: 0.32, attack: 0.24, length: 0.12, loud: 0.34 }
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
  quills(synth) {
    for (const after of beats(5, 0.22)) {
      noise(synth, { from: 1900, to: 900, after, length: 0.05, loud: 0.26 })
    }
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
  hem(synth) {
    for (const after of [0, 0.14, 0.28])
      flap(synth, { pitch: 1100, loud: 0.34, after })
  },
  honk(synth) {
    goose(synth, 262, 0.34)
    goose(synth, 233, 0.3, 0.24)
  },
  moult: (synth) =>
    noise(synth, { from: 900, to: 420, attack: 0.1, length: 0.5, loud: 0.13 }),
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

/** She warns for so many times as long as these were written for. */
const LONGER: Readonly<Record<string, number>> = { tuck: 1.6, recoil: 1 }
const ELSE_LONGER = 1.38

/** The best quilt of the castle, which was four hundred geese once. */
export const eiderdowager: Partial<FoeVoice> = {
  idle(synth, { beat, attack }) {
    if (attack === "wake" && beat === 1) WINDUPS.wake(synth)
  },
  windup: (synth, attack) =>
    (WINDUPS[attack] ?? WINDUPS.swoop)(
      slower(synth, LONGER[attack] ?? ELSE_LONGER),
    ),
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
    for (let i = 0; i < 13; i += 1) {
      const after = 0.55 + i * vary(0.17, 0.2)
      goose(synth, vary(262 + i * 7, 0.12), 0.2 * (1 - i / 14), after)
    }
  },
}
