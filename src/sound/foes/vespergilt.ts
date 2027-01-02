import { beats, breath, creak, jingle, thump } from "../materials"
import { bar, bell, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A coin on a table, or between its fingers. */
export const coin = (synth: Synth, loud: number, after = 0, pitch = 1480) => {
  const high = vary(pitch, 0.02)
  bar(synth, { pitch: high, after, length: 0.34, loud })
  bar(synth, { pitch: high * 1.34, after, length: 0.2, loud: loud * 0.5 })
}

/** Wings as large as a cloak: slow air, that swells and goes. With a sudden start it would be a drum. */
export const wingbeat = (synth: Synth, loud: number, after = 0) => {
  const swell = { after, attack: 0.09, length: 0.2 }
  noise(synth, { from: 210, to: 520, loud: loud * 0.9, q: 0.7, ...swell })
  noise(synth, {
    from: 480,
    to: 170,
    loud: loud * 0.6,
    q: 0.7,
    after: after + 0.12,
    attack: 0.06,
    length: 0.18,
  })
}

/** Low and hollow, as of an organ that somebody leans on. */
export const drone = (
  synth: Synth,
  shape: Readonly<{
    pitch: number
    to?: number
    loud: number
    after?: number
    attack: number
    length: number
  }>,
) => {
  const { pitch, to = pitch, ...rest } = shape
  for (const [high, part] of [
    [1, 1],
    [1.19, 0.6],
    [1.5, 0.5],
  ]) {
    tone(synth, {
      type: "sawtooth",
      from: pitch * high,
      to: to * high,
      cutoff: 620,
      wobble: { rate: 5, depth: pitch / 60 },
      ...rest,
      loud: rest.loud * part,
    })
  }
}

/** Something large comes through the air. */
const whoosh = (synth: Synth) => {
  noise(synth, {
    from: 1700,
    to: 340,
    attack: 0.02,
    length: 0.34,
    loud: 0.6,
    q: 0.9,
  })
  tone(synth, { from: 190, to: 70, length: 0.26, loud: 0.34 })
}
/** A thump that comes after something else. */
const claps = (synth: Synth, pitch: number, loud: number, after: number) => {
  const blow = { after, loud }
  tone(synth, {
    from: pitch * 2.4,
    to: pitch,
    length: 0.2,
    attack: 0.002,
    ...blow,
  })
  noise(synth, { from: 2400, q: 0.5, attack: 0.001, length: 0.035, ...blow })
}
const snap = (synth: Synth, after = 0) => {
  claps(synth, 74, 0.6, after)
  for (const [i, pitch] of [1318, 1568, 1976].entries())
    coin(synth, 0.1, after + 0.02 + i * 0.03, pitch)
}

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** The bat shuts like a purse. That creaks, and then its cord gives way. */
  dons(synth) {
    wingbeat(synth, 0.5)
    snap(synth, 0.2)
    creak(synth, {
      from: 150,
      to: 520,
      after: 0.3,
      attack: 0.24,
      length: 0.06,
      loud: 0.5,
    })
    claps(synth, 92, 0.6, 0.6)
    drone(synth, {
      pitch: 110,
      to: 73,
      loud: 0.34,
      after: 0.6,
      attack: 0.03,
      length: 0.5,
    })
    wingbeat(synth, 0.6, 0.6)
    for (const after of [0.64, 0.7, 0.79, 0.91]) coin(synth, 0.1, after, 1175)
  },
  /** It draws back, and the cloak with it, like a bow. */
  rush(synth) {
    wingbeat(synth, 0.45, 0.14)
    creak(synth, {
      from: 130,
      to: 340,
      after: 0.1,
      attack: 0.6,
      length: 0.1,
      loud: 0.55,
    })
    breath(synth, {
      from: 500,
      to: 1900,
      attack: 0.72,
      length: 0.16,
      loud: 0.5,
    })
  },
  /** All its coins ring as the lining opens, more and more of them. */
  purse(synth) {
    creak(synth, { from: 300, to: 190, attack: 0.14, length: 0.1, loud: 0.34 })
    wingbeat(synth, 0.6, 0.28)
    for (const [i, after] of beats(13, 0.62, 1.5).entries()) {
      bar(synth, {
        pitch: vary(1100 + i * 70, 0.05),
        after: 0.28 + after,
        length: 0.12,
        loud: 0.1 + i * 0.008,
      })
    }
    breath(synth, {
      from: 1500,
      to: 380,
      after: 0.28,
      attack: 0.6,
      length: 0.14,
      loud: 0.42,
    })
  },
  /** Its heels screech over the floor, and then the cloak is drawn again. */
  turns(synth) {
    creak(synth, { from: 620, to: 240, attack: 0.04, length: 0.26, loud: 0.5 })
    const drawn = { after: 0.25, attack: 0.36, length: 0.1 }
    creak(synth, { from: 170, to: 400, loud: 0.5, ...drawn })
    breath(synth, { from: 600, to: 2000, loud: 0.5, ...drawn })
  },
  /** Cloth, and not one coin: that is how one can tell. */
  baits(synth) {
    breath(synth, { from: 900, to: 300, attack: 0.3, length: 0.2, loud: 0.4 })
    wingbeat(synth, 0.4)
  },
  bites(synth) {
    const grows = { attack: 0.52, length: 0.1 }
    drone(synth, { pitch: 87, to: 174, loud: 0.34, ...grows })
    creak(synth, { from: 240, to: 720, loud: 0.5, ...grows })
  },
  /** Three beats up, and then it is quiet up there. */
  drop(synth) {
    for (const after of [0.06, 0.2, 0.33]) wingbeat(synth, 0.55, after)
    const hangs = { after: 0.5, attack: 0.36, length: 0.14 }
    tone(synth, { from: 587, to: 988, loud: 0.16, ...hangs })
    drone(synth, { pitch: 98, loud: 0.12, ...hangs })
  },
  /** Off comes the hat, and its arm goes back, slowly, as far as it can. */
  throw(synth) {
    jingle(synth, 4, 0.14, 0.05)
    noise(synth, {
      from: 420,
      to: 900,
      after: 0.1,
      attack: 0.12,
      length: 0.14,
      loud: 0.4,
      q: 2,
    })
    creak(synth, {
      from: 210,
      to: 560,
      after: 0.28,
      attack: 0.46,
      length: 0.14,
      loud: 0.5,
    })
  },
  /** Three beats up, as before it drops, but then its seam gives way. */
  rain(synth) {
    for (const after of [0.06, 0.2, 0.33]) wingbeat(synth, 0.5, after)
    creak(synth, {
      from: 420,
      to: 160,
      after: 0.48,
      attack: 0.38,
      length: 0.14,
      loud: 0.5,
    })
    for (const [i, after] of beats(10, 0.46, 1.6).entries()) {
      bar(synth, {
        pitch: vary(1760 - i * 90, 0.04),
        after: 0.5 + after,
        length: 0.14,
        loud: 0.12,
      })
    }
  },
}

/** The last sign of each of them: a coin rings out, high and alone, and its ears clap. */
const rings = (synth: Synth) => {
  bar(synth, { pitch: 2093, length: 0.3, loud: 0.3 })
  bar(synth, { pitch: 3136, after: 0.05, length: 0.24, loud: 0.2 })
  noise(synth, { from: 1500, to: 700, length: 0.05, loud: 0.3, q: 1 })
}

const STRIKES: Readonly<Record<string, (synth: Synth) => void>> = {
  rush: whoosh,
  turns: whoosh,
  purse: (synth) => snap(synth),
  bites: (synth) => snap(synth),
  throw(synth) {
    noise(synth, {
      from: 2200,
      to: 600,
      attack: 0.01,
      length: 0.24,
      loud: 0.55,
      q: 1.4,
    })
  },
  rain: (synth) => jingle(synth, 24, 0.14, 0.05),
  drop(synth) {
    noise(synth, { from: 900, to: 240, attack: 0.03, length: 0.3, loud: 0.6 })
    tone(synth, { from: 880, to: 130, length: 0.3, loud: 0.2 })
  },
}

/** Wings, and one coin that it turns over and over between its fingers. */
export const vespergilt: Partial<FoeVoice> = {
  idle(synth, { beat, attack }) {
    if (attack === "stands") coin(synth, 0.08, 0, 1245)
    else {
      wingbeat(synth, 0.4)
      if (beat % 3 === 0) coin(synth, 0.09, 0.2)
    }
  },
  windup: (synth, attack) => (WINDUPS[attack] ?? WINDUPS.rush)(synth),
  antics: { rings },
  strike: (synth, attack) => (STRIKES[attack] ?? STRIKES.rush)(synth),
  rest(synth, { attack }) {
    if (attack === "stung") {
      // Somebody has struck it where the money is.
      tone(synth, {
        type: "triangle",
        from: 740,
        to: 300,
        length: 0.4,
        loud: 0.32,
        wobble: { rate: 9, depth: 26 },
      })
      jingle(synth, 9, 0.12, 0.05)
    } else if (attack === "sheds") {
      // Shut, smaller, and out of it comes a bat.
      snap(synth, 0.15)
      for (const after of [0.46, 0.58, 0.68]) wingbeat(synth, 0.34, after)
    } else {
      // It has hit something that is harder than itself, and is out of breath.
      const isHard =
        attack === "rush" || attack === "turns" || attack === "drop"
      if (isHard) thump(synth, 62, 0.6, 0.24, 0.8)
      if (isHard) jingle(synth, 6, 0.1, 0.05)
      for (const after of [0.25, 0.65])
        breath(synth, { from: 900, to: 320, after, length: 0.3, loud: 0.28 })
    }
  },
  hit(synth) {
    noise(synth, { from: 520, length: 0.09, loud: 0.3 })
    coin(synth, 0.12)
  },
  fell(synth) {
    bell(synth, { pitch: 147, length: 2.4, loud: 0.3 })
    jingle(synth, 22, 0.13, 0.06)
  },
}
