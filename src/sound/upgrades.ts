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
  gossip: {
    // Two that whisper: psst, psst.
    tells(synth) {
      for (const after of [0, 0.06]) {
        const hiss = { after, attack: 0.006, length: 0.05, loud: 0.09, q: 2 }
        noise(synth, { from: vary(4200, 0.15), to: 3300, ...hiss })
      }
    },
  },
  butterKnife: {
    // Something very large is on its way: a tone that falls.
    shadow(synth) {
      const falls = { attack: 0.05, length: 0.4, loud: 0.13 }
      tone(synth, { type: "triangle", from: 1250, to: 310, ...falls })
    },
    falls(synth) {
      boom(synth, 38, 0.6)
      bell(synth, { pitch: 392, length: 1.1, loud: 0.17, bent: 0.02 })
      bell(later(synth, 0.02), {
        pitch: 1046,
        length: 0.5,
        loud: 0.08,
        bent: 0.03,
      })
      noise(synth, { from: 900, to: 260, length: 0.2, loud: 0.26 })
    },
    scrapes(synth) {
      const along = { attack: 0.05, length: 0.5, loud: 0.13, q: 3 }
      noise(synth, { from: 1900, to: 3300, ...along })
    },
  },
  butterflyNet: {
    caught(synth) {
      noise(synth, { from: 700, to: 2300, length: 0.09, loud: 0.15 })
      pluck(later(synth, 0.05), pitchOf("A5"), 0.12, 0.14)
    },
  },
  slipstream: {
    sweeps(synth) {
      const rush = { attack: 0.04, length: 0.2, loud: 0.11, q: 1.2 }
      noise(synth, { from: vary(700, 0.1), to: 1900, ...rush })
    },
    bump(synth) {
      boom(synth, vary(84, 0.06), 0.42)
      noise(synth, { from: 1200, to: 420, length: 0.08, loud: 0.2 })
    },
    gust(synth) {
      const rush = { attack: 0.06, length: 0.34, loud: 0.18, q: 0.8 }
      noise(synth, { from: 500, to: 1500, ...rush })
    },
  },
  heldBreath: {
    // Everything drops away, and one high tone stays.
    held(synth) {
      const gasp = { attack: 0.08, length: 0.13, loud: 0.18, q: 1.2 }
      noise(synth, { from: 900, to: 3600, ...gasp })
      const stays = { after: 0.1, attack: 0.1, length: 0.95, loud: 0.07 }
      tone(synth, { from: pitchOf("E6"), ...stays })
      tone(synth, { from: pitchOf("B5"), ...stays })
    },
    breathes(synth) {
      const sigh = { attack: 0.02, length: 0.32, loud: 0.2, q: 0.9 }
      noise(synth, { from: 2600, to: 500, ...sigh })
      boom(synth, 70, 0.34)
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
  interruption: {
    stops(synth) {
      pluck(synth, pitchOf("A4"), 0.2, 0.09)
      noise(synth, { from: 2400, to: 900, length: 0.06, loud: 0.17 })
    },
  },
  overripe: {
    ripens: (synth) => plop(synth, vary(240, 0.1), 0.12),
    bursts(synth) {
      plop(synth, 96, 0.44)
      plop(later(synth, 0.04), vary(170, 0.1), 0.28)
      noise(synth, { from: 1500, to: 500, length: 0.14, loud: 0.16 })
    },
  },
  juggler: {
    // Each ball in the air is a step higher.
    up(synth, count) {
      pluck(synth, rising(count + 3), 0.13, 0.16)
    },
    all(synth) {
      for (let i = 0; i < 4; i += 1) {
        pluck(later(synth, i * 0.045), rising(i + 5), 0.13)
      }
    },
    drops(synth) {
      for (let i = 0; i < 3; i += 1) {
        pluck(later(synth, i * 0.09), rising(2 - i), 0.07, 0.1)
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
  inkFingers: {
    flicks(synth) {
      plop(synth, vary(330, 0.12), 0.15)
    },
  },
  readAloud: {
    turns(synth) {
      for (let i = 0; i < 3; i += 1) {
        const leaf = { after: i * 0.05, length: 0.08, loud: 0.12 }
        noise(synth, { from: vary(1900 + i * 300, 0.1), q: 0.9, ...leaf })
      }
    },
    answers(synth) {
      for (const [i, note] of ["D5", "F5", "A5"].entries()) {
        const at = { after: i * 0.05, attack: 0.02, length: 0.5, loud: 0.09 }
        tone(synth, { type: "triangle", from: pitchOf(note), ...at })
      }
    },
  },
  spiltMilk: {
    spills(synth) {
      for (const after of [0, 0.08]) {
        plop(later(synth, after), vary(260, 0.12), 0.17)
      }
    },
    drunk(synth) {
      for (let i = 0; i < 3; i += 1) {
        plop(later(synth, i * 0.07), 200 + i * 60, 0.2)
      }
      pluck(later(synth, 0.22), pitchOf("G5"), 0.13)
    },
    slips(synth) {
      const slides = { attack: 0.01, length: 0.2, loud: 0.15 }
      tone(synth, { from: 420, to: 1150, ...slides })
      boom(later(synth, 0.18), 80, 0.3)
    },
  },
  boilingOver: {
    // A kettle, and nobody takes it off the fire.
    boils(synth) {
      const whistles = { attack: 0.12, length: 0.8, loud: 0.1 }
      tone(synth, { from: 1180, to: 2090, ...whistles })
      tone(synth, { from: 1200, to: 2130, ...whistles })
      noise(synth, { from: 2600, to: 5200, q: 0.7, ...whistles })
    },
    steams(synth) {
      const hiss = { attack: 0.02, length: 0.22, loud: 0.09, q: 0.7 }
      noise(synth, { from: 5200, to: 2600, ...hiss })
    },
  },
  oldGrudges: {
    // A line is drawn through a name, and a full stop.
    settled(synth) {
      noise(synth, { from: 2600, to: 3900, length: 0.12, loud: 0.13, q: 2 })
      pluck(later(synth, 0.13), pitchOf("D4"), 0.2)
      pluck(later(synth, 0.13), pitchOf("D5"), 0.12)
    },
  },
  wholeFamily: {
    comes(synth) {
      for (const [i, note] of ["D4", "F4", "A4", "D5"].entries()) {
        bell(later(synth, i * 0.06), {
          pitch: pitchOf(note),
          length: 0.6,
          loud: 0.1,
          bent: 0.01,
        })
      }
    },
    strikes(synth) {
      noise(synth, { from: vary(2300, 0.1), to: 5000, length: 0.09, loud: 0.2 })
      boom(synth, vary(90, 0.1), 0.26)
    },
  },
  evensong: {
    begins(synth) {
      bell(synth, { pitch: pitchOf("A5"), length: 0.9, loud: 0.09, bent: 0.01 })
    },
    rings(synth) {
      const pitch = pitchOf("D5")
      bell(synth, { pitch, length: 0.8, loud: 0.14, bent: 0.01 })
      bell(synth, { pitch: pitch * 1.5, length: 0.5, loud: 0.06, bent: 0.01 })
    },
  },
  rudeFlowers: {
    spits(synth) {
      noise(synth, { from: 3100, to: 1300, length: 0.05, loud: 0.17 })
      plop(synth, vary(420, 0.12), 0.13)
    },
  },
  bakersDozen: {
    bang(synth) {
      boom(synth, 64, 0.42)
      noise(synth, { from: 1100, to: 320, length: 0.22, loud: 0.2, q: 0.6 })
    },
  },
  nestEgg: {
    "falls out"(synth) {
      pluck(synth, pitchOf("B5"), 0.12, 0.1)
      plop(later(synth, 0.05), 310, 0.18)
    },
  },
  looseStitch: {
    pulls(synth) {
      const thread = { attack: 0.01, length: 0.24, loud: 0.12 }
      tone(synth, { type: "triangle", from: 330, to: 1320, ...thread })
    },
    trips(synth) {
      pluck(synth, vary(pitchOf("E4"), 0.04), 0.12, 0.12)
    },
  },
  dripDrip: {
    splashes: (synth) => plop(synth, vary(120, 0.1), 0.32),
    sticks: (synth) => plop(synth, vary(210, 0.1), 0.14),
  },
  welcomeMat: {
    trips(synth) {
      const slides = { attack: 0.01, length: 0.16, loud: 0.13 }
      tone(synth, { from: 300, to: 760, ...slides })
      boom(later(synth, 0.14), 74, 0.4)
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
  looseShoe: {
    flies(synth) {
      const pitch = vary(pitchOf("G5"), 0.02)
      bell(synth, { pitch, length: 0.35, loud: 0.12, bent: 0.02 })
    },
  },
  secondWave: {
    rolls(synth) {
      const rolls = { attack: 0.14, length: 0.6, loud: 0.2, q: 0.6 }
      noise(synth, { from: 380, to: 1300, ...rolls })
    },
  },
  barnacles: {
    snap(synth) {
      noise(synth, { from: vary(2900, 0.1), length: 0.03, loud: 0.2, q: 2 })
      pluck(synth, vary(780, 0.06), 0.1, 0.06)
    },
  },
}

export const soundOfUpgrade = (
  synth: Synth,
  upgrade: UpgradeName,
  what: string,
  reach: number,
) => SOUNDS[upgrade]?.[what]?.(synth, reach)
