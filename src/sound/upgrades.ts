import type { UpgradeName } from "@/src/sim/upgrades"
import { tinkle } from "./glass"
import { pitchOf } from "./scale"
import { later, noise, type Synth, tone, vary } from "./synth"

type Sound = (synth: Synth, reach: number) => void

/** A string that is plucked: short, and in tune. */
const pluck = (synth: Synth, pitch: number, loud: number, length = 0.22) => {
  tone(synth, { type: "triangle", from: pitch, length, loud, attack: 0.002 })
  tone(synth, { from: pitch * 2, length: length * 0.5, loud: loud * 0.3 })
}

const boom = (synth: Synth, pitch: number, loud: number) =>
  tone(synth, { from: pitch * 2.2, to: pitch, length: 0.24, loud })

/** What the tricks of upgrades sound like. What is missing here is silent. */
const SOUNDS: Partial<Record<UpgradeName, Readonly<Record<string, Sound>>>> = {
  nimbleWrists: {
    round(synth) {
      const rush = { attack: 0.05, length: 0.17, loud: 0.2, q: 1.6 }
      noise(synth, { from: vary(1100, 0.1), to: 1900, ...rush })
    },
  },
  honeyThimble: {
    /** One drop, into a small pot. */
    feeds(synth) {
      const drop = { type: "sine", attack: 0.01, length: 0.13 } as const
      tone(synth, { from: 330, to: 620, after: 0.12, loud: 0.12, ...drop })
    },
  },
  quiltedVest: {
    /** A pillow that is hit. */
    softens(synth) {
      const puff = { attack: 0.02, length: 0.16, loud: 0.26, q: 0.7 }
      noise(synth, { from: 620, to: 210, ...puff })
    },
  },
  ironPetticoat: {
    /** A pan that is hit, and its lid. */
    softens(synth) {
      pluck(synth, vary(pitchOf("D5"), 0.02), 0.16, 0.34)
      pluck(later(synth, 0.04), vary(pitchOf("A5"), 0.02), 0.1, 0.26)
      noise(synth, { from: 2900, length: 0.04, loud: 0.14, q: 3 })
    },
  },
  luckyPenny: {
    /** A coin that is flicked, and comes down on its better side. */
    lucky(synth) {
      for (const [after, note] of [
        [0, "E6"],
        [0.06, "A6"],
      ] as const) {
        pluck(later(synth, after), pitchOf(note), 0.16)
      }
    },
  },
  cloudBoots: {
    kick(synth) {
      boom(synth, 105, 0.32)
      noise(synth, { from: 1300, to: 500, length: 0.1, loud: 0.18 })
    },
  },
  heavyHeels: {
    heave(synth) {
      boom(synth, 40, 0.55)
      // And up they go.
      const up = { after: 0.04, attack: 0.05, length: 0.3, loud: 0.26 }
      tone(synth, { type: "triangle", from: 150, to: 520, ...up })
    },
  },
  brambleGarters: {
    thorns(synth) {
      for (const after of [0, 0.035, 0.075]) {
        const snap = { after, length: 0.03, loud: 0.17 }
        noise(synth, { from: vary(1700, 0.2), q: 1.6, ...snap })
      }
    },
  },
  spareEgg: {
    shell(synth) {
      tinkle(synth, 7, 0.07)
      boom(synth, 62, 0.4)
    },
  },
  fallingPiano: {
    // All of its strings at once, and none of them in tune.
    lands(synth) {
      boom(synth, 36, 0.6)
      noise(synth, { from: 1500, to: 240, length: 0.26, loud: 0.28 })
      for (const [i, note] of ["C3", "F3", "B3", "D4", "G4", "C5"].entries()) {
        const at = later(synth, 0.01 + i * 0.012)
        pluck(at, vary(pitchOf(note), 0.02), 0.13, 1.1)
      }
    },
  },
  helpingHand: {
    comes(synth) {
      const swell = { attack: 0.16, length: 0.46, loud: 0.2, q: 0.8 }
      noise(synth, { from: 260, to: 900, ...swell })
      for (const note of ["G3", "D4", "B4"]) {
        const chord = { attack: 0.08, length: 0.5, loud: 0.09 }
        tone(synth, { type: "triangle", from: pitchOf(note), ...chord })
      }
    },
    sweeps(synth) {
      boom(synth, 56, 0.44)
      noise(synth, { from: 1900, to: 700, length: 0.07, loud: 0.28 })
    },
  },
  doorKnocker: {
    knocks(synth) {
      for (const after of [0, 0.09]) {
        boom(later(synth, after), 88, 0.44)
        const wood = { after, length: 0.05, loud: 0.24 }
        noise(synth, { from: 720, to: 380, q: 1.6, ...wood })
      }
    },
  },
  thunderHooves: {
    strikes(synth) {
      boom(synth, vary(66, 0.08), 0.26)
      const spark = { length: 0.05, loud: 0.12, q: 2.2 }
      noise(synth, { from: vary(4300, 0.15), ...spark })
    },
  },
  youngest: {
    /** Lower with each size, and it is heard before each leap. */
    crouches(synth, large) {
      const from = 1500 / large
      for (const after of [0, 0.1]) {
        const peep = { after, attack: 0.01, length: 0.08, loud: 0.13 }
        tone(synth, { type: "triangle", from, to: from * 1.35, ...peep })
      }
    },
    pecks(synth, large) {
      boom(synth, 190 / large, 0.2 + large * 0.07)
      const tap = { length: 0.04, loud: 0.2, q: 2 }
      noise(synth, { from: 2300 / large, ...tap })
    },
    grows(synth, large) {
      for (const [i, note] of ["C5", "E5", "G5", "C6"].entries()) {
        pluck(later(synth, i * 0.07), pitchOf(note) / Math.min(2, large), 0.17)
      }
    },
  },
  henWings: {
    opens(synth) {
      const rush = { attack: 0.03, length: 0.2, loud: 0.24, q: 0.9 }
      noise(synth, { from: 420, to: 1500, ...rush })
    },
    beats(synth) {
      const beat = { attack: 0.03, length: 0.13, loud: 0.17, q: 0.9 }
      noise(synth, { from: vary(760, 0.1), to: 330, ...beat })
    },
    tires(synth) {
      const sighs = { attack: 0.05, length: 0.34, loud: 0.12, q: 1.2 }
      noise(synth, { from: 1400, to: 500, ...sighs })
    },
  },
  longSecond: {
    /** All sinks, and a clock ticks far too slowly. */
    begins(synth) {
      const sinks = { attack: 0.02, length: 0.7, loud: 0.26 }
      tone(synth, { type: "triangle", from: 440, to: 82, ...sinks })
      for (const after of [0.45, 1.05, 1.6]) {
        const tick = { after, length: 0.03, loud: 0.16, q: 4 }
        noise(synth, { from: 2600, ...tick })
      }
    },
    ends(synth) {
      const rises = { attack: 0.06, length: 0.26, loud: 0.18 }
      tone(synth, { type: "triangle", from: 110, to: 440, ...rises })
    },
  },
  longGoodbye: {
    leaves(synth) {
      const whistle = { attack: 0.03, length: 0.34, loud: 0.13 }
      tone(synth, { from: 520, to: 1100, ...whistle })
    },
    knocks(synth) {
      boom(synth, vary(120, 0.1), 0.36)
      const wood = { length: 0.05, loud: 0.26, q: 2 }
      noise(synth, { from: vary(980, 0.1), ...wood })
      pluck(synth, vary(pitchOf("G4"), 0.03), 0.12)
    },
    bursts(synth) {
      tinkle(synth, 4, 0.05)
    },
  },
  firmHandshake: {
    /** Metal that is met by metal, and is glad of it. */
    shakes(synth) {
      boom(synth, 92, 0.42)
      for (const [i, note] of ["D5", "A5", "D6"].entries()) {
        pluck(later(synth, i * 0.05), pitchOf(note), 0.19, 0.5)
      }
      noise(synth, { from: 3400, length: 0.06, loud: 0.2, q: 2 })
    },
  },
  secondWave: {
    rolls(synth) {
      const rolls = { attack: 0.14, length: 0.6, loud: 0.2, q: 0.6 }
      noise(synth, { from: 380, to: 1300, ...rolls })
    },
  },
}

export const soundOfUpgrade = (
  synth: Synth,
  upgrade: UpgradeName,
  what: string,
  reach: number,
) => SOUNDS[upgrade]?.[what]?.(synth, reach)
