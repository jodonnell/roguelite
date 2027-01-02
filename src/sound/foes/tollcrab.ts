import { LAST_SIGN, WARNS } from "@/src/sim/foes/tollcrabBeats"
import type { Bonk } from "@/src/sim/foes/tollcrabMind"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** The creak of a rope that something heavy hangs from. */
const creak = (synth: Synth, after: number, from: number, to: number) => {
  const shape = { after, attack: 0.05, length: 0.08 }
  noise(synth, { from, to, loud: 0.6, q: 15, ...shape })
  const strain = { from: from / 4, to: to / 4, cutoff: 1200, loud: 0.11 }
  tone(synth, { type: "sawtooth", ...strain, ...shape })
}

/** Its claws tap the floor, higher each time. */
const taps = (synth: Synth, at: readonly number[]) =>
  at.forEach((after, i) => {
    const from = 560 + i * 110
    const shape = { after, length: 0.05, loud: 0.26, cutoff: 2600 }
    tone(synth, { type: "square", from, to: from / 2, ...shape })
  })

/** Each of its attacks has a warning of its own, to be known by ear. */
const WINDUPS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** It heaves its bell up: a groan that rises, and the creak of a yoke. */
  toll(synth) {
    const wobble = { rate: 7, depth: 7 }
    const shape = { attack: 0.7, length: 0.22, loud: 0.28, cutoff: 700 }
    tone(synth, { type: "sawtooth", from: 55, to: 165, wobble, ...shape })
    for (let i = 0; i < 4; i += 1) {
      const after = i * 0.18
      const from = 620 + i * 90
      noise(synth, { from, after, attack: 0.05, length: 0.1, loud: 0.3, q: 14 })
    }
  },
  /** Its joints creak as it opens its arms, wider and higher in two goes. */
  clap(synth) {
    creak(synth, 0, 300, 520)
    creak(synth, 0.3, 420, 820)
    const open = { attack: 0.55, length: 0.16, loud: 0.26, cutoff: 1300 }
    tone(synth, { type: "sawtooth", from: 110, to: 330, ...open })
  },
  /** Its claws tap the floor, faster and faster. */
  scuttle(synth) {
    let after = 0
    for (let i = 0; i < 11; i += 1) {
      const from = 520 + i * 55
      const shape = { after, length: 0.04, loud: 0.2 + i * 0.015, cutoff: 2400 }
      tone(synth, { type: "square", from, to: from / 2, ...shape })
      after += 0.084 - i * 0.0055
    }
  },
  /** Chips rattle in the crack: small bells, going up. */
  peal(synth) {
    ;[587, 698, 784, 880, 1047, 1175].forEach((pitch, i) => {
      const after = i * 0.075
      bell(synth, { pitch, after, length: 0.3, loud: 0.2, bent: 0.02 })
    })
  },
  /** Hand over hand up its rope: three heaves, with its bell knocking along. */
  hang(synth) {
    ;[0, 0.23, 0.46].forEach((after, i) => {
      creak(synth, after, 380 + i * 170, 640 + i * 230)
      const pitch = 294 + i * 55
      bar(synth, { pitch, after: after + 0.13, length: 0.1, loud: 0.3 })
    })
  },
  /** The rope is near to tearing: one thin, trembling creak, going down. */
  drop(synth) {
    const thread = { attack: 0.08, hold: 0.24, length: 0.18 }
    const wobble = { rate: 29, depth: 45 }
    const strain = { from: 830, to: 560, cutoff: 1900, loud: 0.15 }
    tone(synth, { type: "sawtooth", wobble, ...strain, ...thread })
    noise(synth, { from: 1300, to: 900, q: 11, loud: 0.4, ...thread })
  },
  /** It whirls its clapper round and round over its head. */
  clapper(synth) {
    ;[0, 0.2, 0.36, 0.5].forEach((after, i) => {
      const round = { after, attack: 0.08 - i * 0.012, length: 0.08 }
      const from = 420 + i * 130
      noise(synth, { from, to: from * 1.9, q: 2, loud: 0.3, ...round })
      tone(synth, { from: from / 2, to: from * 0.8, loud: 0.16, ...round })
    })
  },
  /** It has caught it, and whirls it round twice. */
  clapperAgain(synth) {
    ;[0, 0.27].forEach((after, i) => {
      const round = { after, attack: 0.07, length: 0.09 }
      const from = 550 + i * 160
      noise(synth, { from, to: from * 1.9, q: 2, loud: 0.32, ...round })
      tone(synth, { from: from / 2, to: from * 0.8, loud: 0.18, ...round })
    })
  },
  /** It heaves the bell up, as for a toll, and a doorbell in there rings twice. */
  guest(synth) {
    const shape = { attack: 0.75, length: 0.2, loud: 0.26, cutoff: 800 }
    tone(synth, { type: "sawtooth", from: 82, to: 247, ...shape })
    ;[0.1, 0.55].forEach((after) => {
      bell(synth, { pitch: 659, after, length: 0.22, loud: 0.24, bent: 0.004 })
      bell(synth, { pitch: 523, after: after + 0.15, length: 0.25, loud: 0.24 })
    })
  },
  /** It has nothing on: a gasp, and feet that can't wait. */
  fetch(synth) {
    noise(synth, { from: 700, to: 1900, attack: 0.09, length: 0.05, loud: 0.3 })
    taps(synth, [0.18, 0.25, 0.31, 0.36])
  },
  /** It takes a run up its rope: heaves that come faster, and a bell that hums along. */
  swing(synth) {
    ;[0, 0.3, 0.54, 0.74].forEach((after, i) =>
      creak(synth, after, 340 + i * 120, 560 + i * 170),
    )
    const hum = { attack: 0.8, length: 0.24, loud: 0.26 }
    tone(synth, { type: "triangle", from: 98, to: 220, ...hum })
  },
  /** Out of its house there is no more bell to it: only claws. */
  nip(synth) {
    taps(synth, [0, 0.16, 0.29, 0.39, 0.46])
  },
  nipAgain(synth) {
    taps(synth, [0, 0.12, 0.22, 0.31])
  },
  /** A spring is pressed down, and creaks. */
  pounce(synth) {
    creak(synth, 0, 520, 380)
    creak(synth, 0.16, 440, 320)
    const press = { attack: 0.4, length: 0.17, loud: 0.24, cutoff: 900 }
    tone(synth, { type: "triangle", from: 260, to: 90, ...press })
  },
  pounceAgain(synth) {
    creak(synth, 0, 480, 340)
    const press = { attack: 0.24, length: 0.14, loud: 0.24, cutoff: 900 }
    tone(synth, { type: "triangle", from: 260, to: 100, ...press })
  },
  /** It hauls at the rope of its house, which hums as it is drawn aside. */
  pull(synth) {
    ;[0, 0.26, 0.52].forEach((after, i) => {
      creak(synth, after, 420 + i * 120, 620 + i * 160)
    })
    const hum = { attack: 0.7, length: 0.2, loud: 0.2 }
    tone(synth, { from: 147, to: 196, ...hum })
  },
}

/** So many seconds each of these takes, as it is written. */
const LENGTHS: Readonly<Record<string, number>> = {
  toll: 0.92,
  clap: 0.72,
  scuttle: 0.64,
  peal: 0.66,
  hang: 0.69,
  drop: 0.5,
  clapper: 0.66,
  clapperAgain: 0.43,
  guest: 0.97,
  fetch: 0.41,
  swing: 1,
  nip: 0.51,
  nipAgain: 0.36,
  pounce: 0.57,
  pounceAgain: 0.38,
  pull: 0.9,
}
const LAST = LAST_SIGN / STEPS_PER_SECOND

/** Something has caught its eye: its eyes pop up. */
const starts = (synth: Synth) => {
  const pop = { attack: 0.01, length: 0.07, loud: 0.2 }
  tone(synth, { type: "triangle", from: 310, to: 740, ...pop })
}

/** Both its claws shut, and its bell hums: the same before each blow, and as long before it. */
const lastSign = (synth: Synth) => {
  for (const [i, after] of [0, 0.075].entries()) {
    const shut = { after, length: 0.045, loud: 0.14, cutoff: 3400 }
    tone(synth, { type: "square", from: 1180 + i * 380, to: 620, ...shut })
  }
  bell(synth, { pitch: 1175, after: 0.075, length: 0.13, loud: 0.08 })
}

/** What it does sounds until its last sign, as long as its wind-up is this time. */
const warn = (synth: Synth, attack: string) => {
  const sings = WINDUPS[attack]
  if (!sings) return
  const pace = synth.pace ?? 1
  const steps = WARNS[attack as keyof typeof WARNS] * pace
  const until = Math.max(LAST, steps / STEPS_PER_SECOND - LAST)
  starts(synth)
  sings({ ...synth, pace: until / LENGTHS[attack] })
  lastSign(later({ ...synth, pace: 1 }, until))
}

/** What it says to those who have beaten it before. */
const REMEMBERS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** A doorbell, and then a chuckle down in the bell. */
  guest(synth) {
    bell(synth, { pitch: 659, length: 0.7, loud: 0.3, bent: 0.004 })
    bell(synth, { pitch: 523, after: 0.2, length: 0.9, loud: 0.3, bent: 0.004 })
    ;[0.5, 0.64, 0.78].forEach((after, i) => {
      const from = 190 - i * 22
      const shape = { after, attack: 0.02, length: 0.08, cutoff: 700 }
      tone(synth, {
        type: "sawtooth",
        from,
        to: from * 0.7,
        loud: 0.26,
        ...shape,
      })
    })
  },
  /** The great bell, and the same again from somebody small. */
  echo(synth) {
    bell(synth, { pitch: 220, length: 0.8, loud: 0.34, bent: 0.02 })
    bell(synth, { pitch: 880, after: 0.42, length: 0.9, loud: 0.3, bent: 0.02 })
  },
}

const run = (synth: Synth) => {
  const shape = { attack: 0.08, hold: 0.35, length: 0.4, loud: 0.4 }
  noise(synth, { filter: "lowpass", from: 260, to: 520, ...shape })
}
const snap = (synth: Synth) => {
  const jaw = { length: 0.05, loud: 0.34, cutoff: 2800 }
  tone(synth, { type: "square", from: 900, to: 360, ...jaw })
  noise(synth, { from: 700, to: 1900, attack: 0.03, length: 0.25, loud: 0.26 })
}
/** Something heavy on a chain goes out, and comes back. */
const fling = (synth: Synth) => {
  const out = { attack: 0.03, hold: 0.2, length: 0.4, loud: 0.34 }
  noise(synth, { from: 900, to: 300, q: 1.4, ...out })
  const back = { after: 0.75, attack: 0.45, hold: 0.1, length: 0.1 }
  noise(synth, { from: 300, to: 900, q: 1.4, loud: 0.32, ...back })
}

const leap = (synth: Synth) => {
  const up = { attack: 0.04, length: 0.32, loud: 0.26 }
  tone(synth, { type: "triangle", from: 130, to: 420, ...up })
  noise(synth, { from: 400, to: 1200, ...up })
}

const STRIKES: Readonly<Record<string, (synth: Synth) => void>> = {
  toll: (synth) =>
    bell(synth, { pitch: 147, length: 2.6, loud: 0.62, bent: 0.018 }),
  /** Two hard claws meet over the bell, and that hums with it. */
  clap(synth) {
    noise(synth, { from: 1800, to: 700, length: 0.09, loud: 0.5, q: 0.7 })
    tone(synth, {
      type: "square",
      from: 420,
      to: 130,
      length: 0.09,
      loud: 0.34,
    })
    bell(synth, {
      pitch: 196,
      after: 0.03,
      length: 1.1,
      loud: 0.34,
      bent: 0.02,
    })
  },
  scuttle: run,
  peal(synth) {
    bell(synth, { pitch: 392, length: 1.2, loud: 0.4, bent: 0.03 })
    noise(synth, { from: 700, to: 2600, length: 0.3, loud: 0.3 })
  },
  /** Up it goes, and then its rope complains at each end of its swing. */
  hang(synth) {
    const haul = { attack: 0.08, hold: 0.1, length: 0.25, loud: 0.26 }
    noise(synth, { from: 380, to: 1300, q: 1.6, ...haul })
    creak(synth, 0.55, 540, 420)
    creak(synth, 0.95, 420, 540)
    creak(synth, 1.35, 540, 420)
  },
  /** The rope tears, and what falls whistles. */
  drop(synth) {
    noise(synth, { from: 1700, to: 500, length: 0.06, loud: 0.42, q: 0.8 })
    const fall = { after: 0.03, attack: 0.05, hold: 0.15, length: 0.2 }
    tone(synth, { from: 620, to: 130, loud: 0.22, ...fall })
  },
  clapper: fling,
  clapperAgain: fling,
  /** The great bell tolls at each end of its swing. */
  swing(synth) {
    for (const [i, after] of [0.05, 1.9].entries()) {
      const rush = { after, attack: 0.5, hold: 0.3, length: 0.6, loud: 0.34 }
      noise(synth, { from: 260, to: 800, q: 1.1, ...rush })
      const pitch = i ? 131 : 147
      bell(synth, { pitch, after: after + 0.7, length: 1.6, loud: 0.4 })
    }
  },
  /** Up it goes, with a rush of air. */
  guest(synth) {
    const rush = { attack: 0.05, hold: 0.2, length: 0.5, loud: 0.32 }
    noise(synth, { from: 300, to: 1500, q: 1.2, ...rush })
    bell(synth, { pitch: 196, length: 0.8, loud: 0.3, bent: 0.04 })
  },
  fetch: run,
  nip: snap,
  nipAgain: snap,
  pounce: leap,
  pounceAgain: leap,
  /** The house comes, and it rings by itself as it does. */
  pull(synth) {
    bell(synth, { pitch: 131, length: 2.4, loud: 0.5, bent: 0.05 })
    const rush = { attack: 0.3, hold: 0.2, length: 0.4, loud: 0.3 }
    noise(synth, { from: 260, to: 700, ...rush })
  },
}

const RESTS: Readonly<Record<string, (synth: Synth) => void>> = {
  /** It pants, in and out, and a little less each time. */
  tired(synth) {
    for (const [i, after] of [0.05, 0.38, 0.71].entries()) {
      const breath = { attack: 0.05, loud: 0.3 - i * 0.05, q: 2.5 }
      noise(synth, { from: 500, to: 950, after, length: 0.07, ...breath })
      const out = { after: after + 0.13, length: 0.1, ...breath }
      noise(synth, { from: 850, to: 380, ...out })
    }
  },
  hang(synth) {
    creak(synth, 0.3, 540, 420)
    creak(synth, 0.75, 420, 540)
  },
}

/** So many seconds after the blow, which holds everything for a moment. */
const LAST_BELL_AFTER = 0.68

/** The scale that blows in a row ring on its bell, up to the top, where it claps. */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
const LOWEST = 262

/** The boss: a cracked bell, with a crab in it. */
export const tollcrab: Partial<FoeVoice> = {
  windup: warn,
  strike(synth, attack) {
    STRIKES[attack]?.(synth)
  },
  antics: REMEMBERS,
  rest(synth, { attack }) {
    RESTS[attack]?.(synth)
  },
  hit(synth, { ring }) {
    // The claw first, and the bell that shakes with it.
    const claw = { length: 0.06, loud: 0.3, cutoff: 2200 }
    tone(synth, { type: "square", from: vary(620, 0.08), to: 340, ...claw })
    const note = SCALE[Math.round(ring * (SCALE.length - 1))]
    const pitch = LOWEST * 2 ** (note / 12)
    bell(synth, { pitch, length: 0.7, loud: 0.3 + ring * 0.16, bent: 0.012 })
  },
  /** The last bell comes down on it, with a whistle, and cracks in the end. */
  fell(synth) {
    const whistle = { attack: 0.16, length: 0.08, loud: 0.13 }
    tone(synth, { from: 1500, to: 620, after: 0.45, ...whistle })
    const lands = later(synth, LAST_BELL_AFTER)
    tone(lands, { from: 190, to: 48, length: 0.3, loud: 0.5 })
    bell(lands, { pitch: 131, length: 1.9, loud: 0.6, bent: 0.03 })
    bar(later(synth, LAST_BELL_AFTER + 0.8), {
      pitch: 196,
      length: 0.3,
      loud: 0.3,
    })
  },
}

/** It has hurt itself. What rang. That it lies open now is heard as with every lord. */
export const comeToGrief = (synth: Synth, what: Bonk) => {
  if (what === "robbed") {
    // It gropes for what isn't there: one note that asks.
    tone(synth, { from: 260, to: 420, attack: 0.03, length: 0.2, loud: 0.26 })
    return
  }
  const pitch = {
    bell: 175,
    clapper: 131,
    house: 117,
    outside: 392,
    wall: 208,
  }
  const isBell = what === "bell" || what === "clapper" || what === "house"
  const length = isBell ? 2 : 0.4
  bell(synth, { pitch: pitch[what], length, loud: 0.6, bent: 0.04 })
  tone(synth, { from: 190, to: 60, length: 0.2, loud: 0.45 })
}

/** Its bell cracks further. After that it is deeper, and more out of tune. */
export const crackOpen = (synth: Synth, cracks: number) => {
  for (const after of [0, 0.05, 0.13]) {
    noise(synth, { from: 2100, after, length: 0.05, loud: 0.42, q: 0.6 })
  }
  tone(synth, { from: 160, to: 38, length: 0.5, loud: 0.5 })
  const pitch = 147 / (1 + cracks * 0.12)
  bell(later(synth, 0.06), {
    pitch,
    length: 2.6,
    loud: 0.5,
    bent: 0.02 + cracks * 0.018,
  })
}
