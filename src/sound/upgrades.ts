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
  sourdoughSpine: {
    rises(synth) {
      const swell = { attack: 0.07, length: 0.26, loud: 0.34 }
      tone(synth, { type: "triangle", from: 130, to: 262, ...swell })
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
