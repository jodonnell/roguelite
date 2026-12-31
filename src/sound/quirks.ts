import type { QuirkEvent } from "@/src/sim/quirks/events"
import { pitchOf } from "./scale"
import { bell, noise, type Synth, tone, vary } from "./synth"

type Of<Type extends QuirkEvent["type"]> = Extract<QuirkEvent, { type: Type }>

/** Someone who hums, with two notes and no words. */
const hum = (synth: Synth, from: number, to: number, after = 0) =>
  tone(synth, {
    type: "triangle",
    from,
    to,
    after,
    attack: 0.03,
    length: 0.16,
    loud: 0.13,
  })

/** So many hands, each at its own moment. */
const claps = (synth: Synth, count: number, seconds: number, loud: number) => {
  for (let i = 0; i < count; i += 1) {
    const after = vary((i / count) * seconds + 0.02, 0.4)
    const from = vary(1500, 0.3)
    noise(synth, { from, q: 1.1, after, length: 0.03, loud })
  }
}

/** What quirks sound like, plainly. What is missing here is silent. */
export const QUIRK_SOUNDS: {
  [Type in QuirkEvent["type"]]?: (synth: Synth, event: Of<Type>) => void
} = {
  clap: (synth, { loud }) =>
    claps(synth, 10 + Math.round(loud * 22), 0.5 + loud * 0.7, 0.08),
  boo(synth) {
    for (const from of [196, 175, 147]) {
      const voice = { attack: 0.12, length: 0.45, loud: 0.09 }
      tone(synth, { type: "triangle", from, to: from * 0.85, ...voice })
    }
  },
  bow(synth) {
    hum(synth, 392, 330)
    hum(synth, 294, 294, 0.16)
  },
  honk(synth) {
    for (const after of [0, 0.1]) {
      const reed = { after, attack: 0.01, length: 0.08, cutoff: 1700 }
      const from = vary(330, 0.08)
      tone(synth, {
        type: "sawtooth",
        from,
        to: from * 0.82,
        loud: 0.2,
        ...reed,
      })
    }
  },
  gobble(synth) {
    for (const after of [0, 0.08, 0.16]) {
      tone(synth, { from: 240, to: 420, after, length: 0.06, loud: 0.2 })
    }
  },
  echo(synth) {
    noise(synth, { from: 900, to: 380, attack: 0.05, length: 0.22, loud: 0.13 })
  },
  douse(synth) {
    noise(synth, { from: 5200, to: 1800, length: 0.35, loud: 0.13 })
  },
  bolt(synth) {
    noise(synth, {
      from: 4800,
      to: 700,
      attack: 0.001,
      length: 0.16,
      loud: 0.4,
    })
    const rumble = { filter: "lowpass", length: 0.7, loud: 0.34 } as const
    noise(synth, { from: 340, to: 80, after: 0.08, ...rumble })
  },
  tickle(synth, { level }) {
    // It breathes in, and then in even more.
    const breath = { attack: 0.3, length: 0.2, loud: 0.12 + level * 0.05, q: 1 }
    noise(synth, { from: 700, to: 1900 + level * 900, ...breath })
    hum(synth, 294 + level * 98, 440 + level * 146)
  },
  sneeze(synth) {
    noise(synth, {
      from: 5200,
      to: 900,
      attack: 0.004,
      length: 0.34,
      loud: 0.32,
    })
    tone(synth, { from: 520, to: 130, length: 0.2, loud: 0.26 })
  },
  doze(synth) {
    const snore = { attack: 0.35, length: 0.4, loud: 0.24, q: 2.4 }
    noise(synth, { from: 260, to: 420, ...snore })
  },
  wake: (synth) => hum(synth, 330, 660),
  sprout(synth) {
    tone(synth, { from: 392, to: 784, attack: 0.03, length: 0.2, loud: 0.1 })
  },
  picked(synth) {
    ;["A5", "D6"].forEach((note, i) => {
      const shape = { after: i * 0.07, length: 0.35, loud: 0.13 }
      tone(synth, { from: pitchOf(note), ...shape })
    })
  },
  helpedUp(synth) {
    ;["D4", "A4", "D5", "F5"].forEach((note, i) => {
      const shape = { after: i * 0.12, attack: 0.06, length: 0.9, loud: 0.15 }
      const wobble = { rate: 6, depth: 7 }
      tone(synth, { from: pitchOf(note), wobble, ...shape })
    })
  },
  hatOn(synth, { hats }) {
    const from = 330 + hats * 40
    tone(synth, { from, to: from * 0.6, length: 0.07, loud: 0.2 })
  },
  hatsOff(synth) {
    for (const after of [0, 0.09, 0.2]) {
      tone(synth, { from: 520, to: 230, after, length: 0.07, loud: 0.13 })
    }
  },
  beat(synth, { beat }) {
    const isThree = beat === 2
    const pitch = isThree ? 1175 : beat === 1 ? 880 : 784
    bell(synth, {
      pitch,
      length: isThree ? 0.4 : 0.14,
      loud: isThree ? 0.1 : 0.03,
    })
  },
  ranDown(synth) {
    ;[0, 0.14, 0.34, 0.62].forEach((after, i) => {
      noise(synth, {
        from: 2600 - i * 350,
        q: 3,
        after,
        length: 0.03,
        loud: 0.2,
      })
    })
    tone(synth, {
      type: "triangle",
      from: 220,
      to: 98,
      length: 0.7,
      loud: 0.12,
    })
  },
  politeKnock(synth) {
    for (const after of [0.02, 0.25]) {
      const wood = {
        type: "square",
        length: 0.07,
        loud: 0.3,
        cutoff: 800,
      } as const
      tone(synth, { from: 210, to: 150, after, ...wood })
    }
  },
  chat(synth) {
    ;[392, 349, 440].forEach((from, i) => hum(synth, from, from, i * 0.12))
  },
  given(synth) {
    hum(synth, 660, 880)
    tone(synth, { from: 1320, after: 0.14, length: 0.3, loud: 0.11 })
  },
}
