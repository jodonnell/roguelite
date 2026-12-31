import type { UpgradeName } from "@/src/sim/upgrades"
import { tinkle } from "./glass"
import { pitchOf, rising } from "./scale"
import { bell, later, noise, type Synth, tone, vary } from "./synth"

type Sound = (synth: Synth, reach: number) => void

/** Something wet and thick, that comes loose. */
const plop = (synth: Synth, from: number, loud: number) => {
  tone(synth, { from, to: from * 2.6, length: 0.09, loud })
  noise(synth, { from: from * 4, to: from * 2, length: 0.07, loud: loud * 0.4 })
}

/** A string that is plucked: short, and in tune. */
const pluck = (synth: Synth, pitch: number, loud: number, length = 0.22) => {
  tone(synth, { type: "triangle", from: pitch, length, loud, attack: 0.002 })
  tone(synth, { from: pitch * 2, length: length * 0.5, loud: loud * 0.3 })
}

const boom = (synth: Synth, pitch: number, loud: number) =>
  tone(synth, { from: pitch * 2.2, to: pitch, length: 0.24, loud })

/** What the tricks of upgrades sound like. What is missing here is silent. */
const SOUNDS: Partial<Record<UpgradeName, Readonly<Record<string, Sound>>>> = {
  porridge: {
    skin: (synth) => plop(synth, vary(150, 0.08), 0.34),
    scald(synth) {
      for (const [i, from] of [130, 185, 160].entries()) {
        plop(later(synth, i * 0.05), vary(from, 0.1), 0.24)
      }
      // It hisses where it lands.
      const hiss = { after: 0.08, attack: 0.03, length: 0.36, loud: 0.16 }
      noise(synth, { from: 4200, to: 1900, q: 0.6, ...hiss })
    },
    stand(synth) {
      // A heart, twice, and then a chord that holds.
      for (const after of [0, 0.16]) boom(later(synth, after), 48, 0.6)
      for (const note of ["D4", "A4", "D5"]) {
        const swell = { after: 0.3, attack: 0.1, length: 0.8, loud: 0.12 }
        tone(synth, { type: "triangle", from: pitchOf(note), ...swell })
      }
    },
  },
  whetstone: {
    keen(synth) {
      // Steel along a wet stone.
      const edge = { attack: 0.004, length: 0.15, loud: 0.13, q: 2.4 }
      noise(synth, { from: vary(3000, 0.08), to: 5600, ...edge })
      const pitch = vary(1568, 0.02)
      bell(synth, { pitch, length: 0.3, loud: 0.07, bent: 0.01 })
    },
  },
  deepPurse: {
    pays(synth) {
      for (let i = 0; i < 5; i += 1) {
        pluck(later(synth, i * 0.06), rising(i + 2), 0.13, 0.18)
      }
    },
  },
  nimbleWrists: {
    dashCut(synth) {
      const rush = { attack: 0.004, length: 0.08, loud: 0.26, q: 1.7 }
      noise(synth, { from: 1700, to: 4400, ...rush })
    },
    round(synth) {
      const rush = { attack: 0.05, length: 0.17, loud: 0.1, q: 1.6 }
      noise(synth, { from: vary(1100, 0.1), to: 1900, ...rush })
    },
  },
  honeyThimble: {
    stick(synth) {
      const from = vary(300, 0.1)
      tone(synth, { from, to: from * 0.55, length: 0.16, loud: 0.16 })
    },
    pot(synth) {
      tinkle(synth, 4, 0.06)
      plop(synth, 105, 0.42)
      plop(later(synth, 0.09), 140, 0.26)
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
      const up = { after: 0.04, attack: 0.05, length: 0.3, loud: 0.16 }
      tone(synth, { type: "triangle", from: 150, to: 520, ...up })
    },
  },
  brambleGarters: {
    thorns(synth) {
      for (const after of [0, 0.035, 0.075]) {
        const snap = { after, length: 0.03, loud: 0.17 }
        noise(synth, { from: vary(2500, 0.2), q: 1.6, ...snap })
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
      const swell = { attack: 0.07, length: 0.26, loud: 0.2 }
      tone(synth, { type: "triangle", from: 130, to: 262, ...swell })
    },
  },
  duet: {
    answer(synth, reach) {
      // The other hand answers a fifth higher.
      pluck(synth, pitchOf("D5"), 0.13)
      pluck(later(synth, 0.07), pitchOf("A5"), 0.13)
      if (reach === 0) return
      pluck(later(synth, 0.14), pitchOf("D6"), 0.11, 0.5)
    },
  },
  dogEar: {
    pages(synth) {
      for (let i = 0; i < 6; i += 1) {
        const leaf = { after: i * 0.035, length: 0.07, loud: 0.15 - i * 0.015 }
        noise(synth, { from: vary(1700 + i * 260, 0.15), q: 0.9, ...leaf })
      }
    },
  },
  goodChina: {
    smash(synth) {
      for (let i = 0; i < 4; i += 1) {
        const piece = { after: i * 0.03, length: 0.13, loud: 0.09, bent: 0.03 }
        bell(synth, { pitch: vary(2100, 0.2), ...piece })
      }
    },
  },
  hopscotch: {
    // Each hop is a step higher than the last: here, the reach is their count.
    hop(synth, count) {
      pluck(synth, rising(count + 1), 0.17)
      noise(synth, { from: 3800, length: 0.03, loud: 0.07 })
    },
    home(synth) {
      boom(synth, 52, 0.5)
      for (const [i, step] of [6, 4, 2, 0].entries()) {
        pluck(later(synth, i * 0.05), rising(step), 0.13)
      }
    },
  },
}

export const soundOfUpgrade = (
  synth: Synth,
  upgrade: UpgradeName,
  what: string,
  reach: number,
) => SOUNDS[upgrade]?.[what]?.(synth, reach)
