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
const snap = (synth: Synth) => {
  thump(synth, 74, 0.6, 0.2, 1)
  jingle(synth, 5, 0.14, 0.03)
}

const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** Out of the bat something much larger unfolds. */
  dons(synth) {
    drone(synth, { pitch: 73, to: 110, loud: 0.3, attack: 0.72, length: 0.16 })
    for (const after of [0, 0.2, 0.38]) wingbeat(synth, 0.5, after)
    breath(synth, {
      from: 300,
      to: 1300,
      after: 0.42,
      attack: 0.36,
      length: 0.1,
      loud: 0.4,
    })
    coin(synth, 0.16, 0.6, 1175)
  },
  /** It draws back, and the cloak with it, like a bow. */
  rush(synth) {
    creak(synth, { from: 130, to: 340, attack: 0.56, length: 0.1, loud: 0.55 })
    breath(synth, { from: 500, to: 1900, attack: 0.6, length: 0.08, loud: 0.5 })
    coin(synth, 0.13, 0.42, 1568)
  },
  /** All its coins ring as the lining opens, more and more of them. */
  purse(synth) {
    for (const [i, after] of beats(13, 0.84, 1.5).entries()) {
      bar(synth, {
        pitch: vary(1100 + i * 70, 0.05),
        after,
        length: 0.12,
        loud: 0.1 + i * 0.008,
      })
    }
    breath(synth, {
      from: 1500,
      to: 380,
      attack: 0.8,
      length: 0.12,
      loud: 0.42,
    })
  },
  /** Its heels screech over the floor, and then the cloak is drawn again. */
  turns(synth) {
    creak(synth, { from: 620, to: 240, attack: 0.04, length: 0.24, loud: 0.5 })
    const drawn = { after: 0.26, attack: 0.32, length: 0.08 }
    creak(synth, { from: 170, to: 400, loud: 0.5, ...drawn })
    breath(synth, { from: 600, to: 2000, loud: 0.5, ...drawn })
  },
  /** Cloth, and not one coin: that is how one can tell. */
  baits(synth) {
    breath(synth, { from: 900, to: 300, attack: 0.3, length: 0.2, loud: 0.4 })
    wingbeat(synth, 0.4)
  },
  bites(synth) {
    const grows = { attack: 0.28, length: 0.06 }
    drone(synth, { pitch: 87, to: 174, loud: 0.34, ...grows })
    creak(synth, { from: 240, to: 720, loud: 0.5, ...grows })
  },
  /** Three beats up, and then it is quiet up there. */
  drop(synth) {
    for (const after of [0, 0.17, 0.32]) wingbeat(synth, 0.55, after)
    const whistle = { after: 0.46, attack: 0.4, length: 0.16, loud: 0.16 }
    tone(synth, { from: 587, to: 988, ...whistle })
    drone(synth, {
      pitch: 98,
      loud: 0.12,
      after: 0.46,
      attack: 0.4,
      length: 0.14,
    })
  },
  /** It picks what to throw, and swings it round and round, faster and faster. */
  throw(synth) {
    jingle(synth, 4, 0.14, 0.05)
    for (const [i, after] of [0.16, 0.36, 0.52, 0.65, 0.75].entries()) {
      noise(synth, {
        from: 500 + i * 130,
        to: 1000 + i * 260,
        after,
        attack: 0.05,
        length: 0.09,
        loud: 0.34 + i * 0.05,
        q: 2,
      })
    }
  },
  /** Three beats up, as before it drops, but then its seam gives way. */
  rain(synth) {
    for (const after of [0, 0.17, 0.32]) wingbeat(synth, 0.5, after)
    creak(synth, {
      from: 420,
      to: 160,
      after: 0.44,
      attack: 0.4,
      length: 0.12,
      loud: 0.5,
    })
    for (const [i, after] of beats(10, 0.5, 1.6).entries()) {
      bar(synth, {
        pitch: vary(1760 - i * 90, 0.04),
        after: 0.46 + after,
        length: 0.14,
        loud: 0.12,
      })
    }
  },
}

const STRIKES: Readonly<Record<string, (synth: Synth) => void>> = {
  rush: whoosh,
  turns: whoosh,
  purse: snap,
  bites: snap,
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
      for (const after of [0, 0.15, 0.27]) wingbeat(synth, 0.34, after)
    } else {
      breath(synth, { from: 900, to: 320, length: 0.5, loud: 0.28 })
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
