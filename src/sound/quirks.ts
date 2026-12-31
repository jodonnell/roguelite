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

/**
 * What three mice march to: one note of it for each hit, so that who fights well hears
 * it to its end.
 */
const MARCH = [
  ..."D5 D5 G5 A5 Bb5 A5 G5 D5".split(" "),
  ..."Eb5 G5 F5 D5 C5 D5 Bb4 G4".split(" "),
].map(pitchOf)
const OOM = ["G2", "D2"].map(pitchOf)
const PAH = [
  ["Bb3", "D4"],
  ["A3", "F4"],
].map((chord) => chord.map(pitchOf))

/** A small horn, blown with all of one's might. */
const horn = (
  synth: Synth,
  from: number,
  { to = from, after = 0, length = 0.16, loud = 0.09 },
) =>
  tone(synth, {
    type: "sawtooth",
    from,
    to,
    after,
    attack: 0.018,
    length,
    loud,
    cutoff: Math.max(500, from * 3.2),
    wobble: { rate: 6, depth: from * 0.008 },
  })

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
  band(synth, { plays, note }) {
    const bar = Math.floor(note / 2)
    if (plays === "oom") {
      const from = OOM[bar % OOM.length]
      horn(synth, from, { to: from * 0.97, length: 0.14, loud: 0.2 })
      noise(synth, { from: 130, filter: "lowpass", length: 0.06, loud: 0.12 })
    }
    if (plays === "pah")
      for (const from of PAH[Math.floor(bar / 4) % PAH.length])
        horn(synth, from, { length: 0.07, loud: 0.05 })
    if (plays === "tune") {
      horn(synth, MARCH[note % MARCH.length], { length: 0.22, loud: 0.11 })
      noise(synth, { from: 7000, length: 0.12, loud: 0.04 })
    }
    if (plays === "proud") {
      ;["G4", "Bb4", "D5", "G5"].forEach((one, i) => {
        const isLast = i === 3
        const shape = { after: i * 0.07, length: isLast ? 0.5 : 0.07 }
        horn(synth, pitchOf(one), { ...shape, loud: 0.1 })
      })
      noise(synth, { from: 6500, after: 0.21, length: 0.5, loud: 0.06 })
    }
    if (plays === "sorry") {
      // Lower and lower, and the last one gives way.
      ;["D4", "C#4", "C4"].forEach((one, i) =>
        horn(synth, pitchOf(one), { after: i * 0.2, length: 0.15, loud: 0.12 }),
      )
      const last = pitchOf("B3")
      horn(synth, last, { to: last * 0.7, after: 0.6, length: 0.6, loud: 0.13 })
    }
    if (plays === "bored") {
      horn(synth, OOM[0], { to: OOM[0] * 0.8, length: 0.3, loud: 0.16 })
      hum(synth, 520, 390, 0.5)
    }
  },
  caught(synth) {
    // Something goes in, and the skin of the bubble sings.
    tone(synth, { from: 300, to: 1100, length: 0.09, loud: 0.16 })
    const wobble = { rate: 11, depth: 30 }
    tone(synth, { from: 1175, after: 0.08, length: 0.3, loud: 0.07, wobble })
  },
  tramp(synth) {
    // Far too low and far too large for whoever makes it.
    tone(synth, { from: vary(74), to: 38, length: 0.2, loud: 0.3 })
    noise(synth, { from: 190, filter: "lowpass", length: 0.12, loud: 0.12 })
  },
  quake(synth) {
    tone(synth, { from: 92, to: 30, length: 0.55, loud: 0.5 })
    noise(synth, {
      from: 420,
      to: 70,
      filter: "lowpass" as const,
      length: 0.6,
      loud: 0.34,
    })
    // What was on the shelves is still rattling, and something is coming down.
    for (const after of [0.09, 0.16, 0.21, 0.29])
      tone(synth, { from: vary(1500, 0.3), after, length: 0.05, loud: 0.05 })
    noise(synth, {
      from: 2400,
      to: 3400,
      q: 2,
      after: 0.2,
      attack: 0.3,
      length: 0.4,
      loud: 0.05,
    })
  },
  stoneBroke(synth) {
    tone(synth, { from: 170, to: 52, length: 0.22, loud: 0.36 })
    noise(synth, { from: 1500, to: 260, length: 0.3, loud: 0.26 })
  },
  unwraps(synth, { holds }) {
    noise(synth, { from: 3200, to: 5200, q: 2, length: 0.12, loud: 0.12 })
    if (holds !== "bang") {
      hum(synth, 660, 880, 0.05)
      return
    }
    // It ticks faster and faster, and its fuse hisses all the while.
    noise(synth, { from: 5200, to: 7600, attack: 0.7, length: 0.3, loud: 0.08 })
    let after = 0
    for (let gap = 0.17; after < 0.98; gap *= 0.84) {
      tone(synth, { from: 1500, to: 1100, after, length: 0.03, loud: 0.2 })
      after += Math.max(0.04, gap)
    }
  },
  opened(synth, { holds }) {
    if (holds === "bang") {
      tone(synth, { from: 150, to: 34, length: 0.5, loud: 0.5 })
      noise(synth, { from: 2600, to: 200, length: 0.5, loud: 0.42 })
      return
    }
    // The first five notes of a birthday song that nobody else sings.
    ;["G4", "G4", "Bb4", "D5", "G5"].forEach((note, i) =>
      tone(synth, {
        type: "triangle" as const,
        from: pitchOf(note),
        after: i * 0.075,
        length: i === 4 ? 0.4 : 0.08,
        loud: 0.14,
      }),
    )
  },
  caseBurst(synth, { holds }) {
    // Two locks spring open, and cloth flaps out.
    for (const after of [0, 0.05])
      tone(synth, { from: 2100, to: 1300, after, length: 0.05, loud: 0.17 })
    noise(synth, { from: 500, to: 1900, after: 0.06, length: 0.3, loud: 0.3 })
    if (holds === "laundry")
      for (const after of [0.2, 0.3, 0.38, 0.5])
        noise(synth, { from: 700, to: 300, after, length: 0.07, loud: 0.14 })
  },
  packed(synth) {
    noise(synth, { from: 420, to: 240, length: 0.09, loud: 0.2 })
    for (const after of [0.16, 0.25])
      tone(synth, { from: 1300, to: 1900, after, length: 0.05, loud: 0.13 })
  },
}
