import { hurt } from "../heroes"
import { dashes, swings } from "../heroes/moves"
import { playReady } from "../heroes/ready"
import { tinkle } from "../glass"
import { playKnack } from "../knacks"
import { boing, chimes, thump } from "../materials"
import { nightfall } from "../moments"
import { pitchOf } from "../scale"
import { soundOfUpgrade } from "../upgrades"
import { voiceOfWeapon } from "../weapons"
import { bell, later, noise, tone, vary } from "../synth"
import type { Sounds } from "./sounds"

/** What the hero does, and what becomes of it. */
export const soundsOfHero: Sounds = {
  jump(synth) {
    const from = vary(230, 0.09)
    const to = from * vary(1.8, 0.1)
    tone(synth, { from, to, length: vary(0.13, 0.12), loud: 0.2 })
    const cloth = { from: vary(700, 0.2), to: vary(1400, 0.2) }
    noise(synth, { ...cloth, length: 0.09, loud: vary(0.11, 0.4) })
  },
  airJump(synth) {
    const from = vary(390, 0.07)
    const to = from * vary(1.9, 0.08)
    tone(synth, { from, to, length: vary(0.17, 0.1), loud: 0.26 })
    const puff = { attack: 0.02, length: 0.18, loud: vary(0.17, 0.3) }
    noise(synth, { from: vary(1100, 0.15), to: vary(2600, 0.15), ...puff })
  },
  land(synth) {
    const from = vary(135, 0.12)
    tone(synth, { from, to: vary(62, 0.08), length: 0.09, loud: 0.28 })
    // Two feet, which never come down quite together.
    for (const after of [0, vary(0.028, 0.6)]) {
      const foot = { after, length: 0.05, loud: vary(0.13, 0.35) }
      noise(synth, { filter: "lowpass", from: vary(750, 0.2), ...foot })
    }
  },
  dash(synth, { hero }) {
    const own = dashes[hero]
    if (own) {
      own(synth)
      return
    }
    const shape = { attack: 0.03, length: vary(0.2, 0.12), loud: 0.34, q: 1.4 }
    noise(synth, { from: vary(750, 0.12), to: vary(2500, 0.12), ...shape })
  },
  swing(synth, { heft, windupSeconds, cuts, weapon, hero, stage }) {
    const found = voiceOfWeapon(weapon)
    if (found) {
      found.swing(synth, { windupSeconds })
      return
    }
    const own = weapon ? undefined : swings[hero]
    if (own) {
      own(synth, { at: Math.max(0.01, windupSeconds), stage, heft })
      return
    }
    // The rush of air is loudest just when it can hit.
    const from = 2200 - heft * 1600
    // It goes to and fro: one falls, and another rises a little.
    const isBack = Math.random() < 0.5
    const [first, last] = isBack ? [0.6, 0.85] : [1, 0.45]
    const attack = 0.03 + heft * 0.05
    for (let i = 0; i < cuts; i += 1) {
      const after = Math.max(0, windupSeconds - attack) + i * 0.055
      const length = 0.11 + heft * 0.17
      const loud = 0.26 + heft * 0.34
      const rush = { after, attack, length, loud, q: 1.5 }
      const pitch = vary(from, 0.1)
      noise(synth, { from: pitch * first, to: pitch * last, ...rush })
    }
    // Something heavy hums as it goes round.
    const hum = { after: windupSeconds / 2, attack: 0.1, length: 0.16 }
    tone(synth, {
      from: vary(75, 0.08),
      to: 120,
      loud: heft ** 2 * 0.7 + 0.001,
      ...hum,
    })
  },
  plunge(synth) {
    const shape = { attack: 0.07, length: 0.24, loud: 0.24 }
    tone(synth, { type: "triangle", from: 880, to: 210, ...shape })
    noise(synth, { from: 2600, to: 600, ...shape })
  },
  slam(synth) {
    thump(synth, 48, 0.62, 0.28)
    noise(synth, { filter: "lowpass", from: 900, length: 0.25, loud: 0.38 })
  },
  bounce(synth) {
    const from = vary(260)
    const spring = { rate: 24, depth: 26 }
    const shape = { length: 0.26, loud: 0.3 }
    tone(synth, { type: "triangle", from, to: 740, wobble: spring, ...shape })
  },
  noWayDown(synth) {
    // Knuckles on a thick floor
    for (const after of [0, 0.07]) {
      const from = vary(150, 0.06)
      tone(synth, { from, to: from * 0.7, length: 0.06, loud: 0.2, after })
    }
  },
  crushed(synth) {
    // Something great was on top of it: the floor gives a little, and so does it.
    thump(synth, 40, 0.62, 0.3, 0.3)
    noise(synth, { filter: "lowpass", from: 700, length: 0.16, loud: 0.42 })
    boing(synth, { from: 110, to: 82, after: 0.08, loud: 0.2, rate: 9 })
  },
  heroHurt: (synth, { hero }) => hurt(synth, hero),
  heroFell: (synth) => nightfall(synth),
  hatch(synth) {
    // A shell cracks twice, and something in it is wide awake.
    for (const after of [0, 0.13]) {
      noise(synth, { from: 3400, q: 0.7, after, length: 0.05, loud: 0.4 })
      tinkle(later(synth, after), 3, 0.06)
    }
    chimes(later(synth, 0.3), ["D5", "F5", "A5", "D6"], 0.08, 0.22, 0.9)
  },
  helm(synth) {
    bell(synth, { pitch: pitchOf("D4"), length: 1.3, loud: 0.42, bent: 0.012 })
    bell(synth, { pitch: pitchOf("A4"), length: 0.7, loud: 0.2 })
    thump(synth, 74, 0.34, 0.16)
  },
  calm(synth) {
    chimes(synth, ["A5", "E6"], 0.06, 0.12, 0.5)
  },
  hiccup(synth) {
    tone(synth, { from: 340, to: 1050, length: 0.09, loud: 0.3 })
    noise(synth, { from: 1900, after: 0.05, length: 0.03, loud: 0.2 })
  },
  moth(synth) {
    for (let i = 0; i < 9; i += 1) {
      const from = vary(1100, 0.2)
      const shape = { after: i * 0.034, length: 0.03, loud: 0.2 - i * 0.015 }
      noise(synth, { from, q: 1.2, ...shape })
    }
  },
  upgrade: (synth, { upgrade, what, reach }) =>
    soundOfUpgrade(synth, upgrade, what, reach),
  knack: playKnack,
  knackReady: (synth, { hero }) => playReady(synth, hero),
}
