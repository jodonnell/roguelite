import { later, noise, type Synth, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** Many wings at once, that get to this pitch. */
const swarm = (synth: Synth, from: number, to: number, length: number) => {
  for (const apart of [1, 1.12, 1.27]) {
    const hum = { attack: 0.04, length, loud: 0.08, cutoff: 1400 }
    const pitch = vary(from * apart)
    tone(synth, { type: "sawtooth", from: pitch, to: to * apart, ...hum })
  }
}

export const beekeeper: KnackSounds = {
  whistle(synth) {
    const breath = { attack: 0.015, loud: 0.15 }
    tone(synth, { from: 1500, to: 2350, length: 0.1, ...breath })
    tone(synth, { from: 2350, to: 1900, after: 0.1, length: 0.14, ...breath })
  },
  // Only the dipper, through the air.
  point(synth) {
    noise(synth, { from: 900, to: 2400, length: 0.07, loud: 0.12, q: 1.6 })
  },
  // "There!", and off it goes.
  send(synth) {
    const from = vary(300, 0.08)
    const dart = { length: 0.14, loud: 0.1, cutoff: 1800 }
    tone(synth, { type: "sawtooth", from, to: from * 2.2, ...dart })
    tone(synth, { from: 900, to: 1200, length: 0.05, loud: 0.08 })
  },
  // Sticky, and they have smelled it.
  honey(synth) {
    tone(synth, { from: 260, to: 130, length: 0.12, loud: 0.3 })
    swarm(synth, 300, 520, 0.24)
  },
  // Where is she?
  lost(synth) {
    swarm(synth, 340, 180, 0.2)
  },
  // A flat hand, and it goes down in a spin.
  swatted(synth) {
    noise(synth, { from: 2200, to: 800, length: 0.05, loud: 0.3, q: 0.8 })
    const from = vary(560, 0.08)
    const spin = { after: 0.03, length: 0.26, loud: 0.13, cutoff: 1500 }
    tone(synth, { type: "sawtooth", from, to: from * 0.35, ...spin })
  },
  guard(synth) {
    swarm(synth, 420, 200, 0.22)
    tone(synth, { from: 210, to: 90, length: 0.16, loud: 0.35 })
    noise(synth, { from: 1800, to: 700, length: 0.09, loud: 0.2 })
  },
  // All of them at once, and higher and higher.
  roused(synth) {
    swarm(synth, 240, 760, 0.34)
    tone(synth, { from: 180, to: 540, length: 0.24, loud: 0.22 })
  },
  // One blow, and it was all three.
  avenged(synth) {
    tone(synth, { from: 170, to: 55, length: 0.24, loud: 0.5 })
    noise(synth, { from: 2600, to: 700, length: 0.1, loud: 0.32 })
    swarm(synth, 700, 300, 0.26)
  },
  part(synth) {
    const from = vary(700, 0.1)
    tone(synth, { from, to: from * 0.4, length: 0.09, loud: 0.2 })
  },
  picked(synth) {
    const chirp = { length: 0.07, loud: 0.12 }
    tone(synth, { from: 620, to: 930, ...chirp })
    tone(synth, { from: 930, to: 1240, after: 0.07, ...chirp })
  },
  sting(synth) {
    const from = vary(420, 0.12)
    const buzz = { length: 0.06, loud: 0.17, cutoff: 1500 }
    tone(synth, { type: "sawtooth", from, to: from * 1.5, ...buzz })
  },
  // They strain, and it comes off the floor.
  lift(synth) {
    swarm(synth, 130, 260, 0.45)
    tone(synth, { from: 300, to: 620, after: 0.08, length: 0.2, loud: 0.12 })
  },
  carry(synth) {
    swarm(synth, 190, 330, 0.5)
    tone(synth, { from: 520, to: 1040, after: 0.05, length: 0.2, loud: 0.12 })
  },
  // They wax it to the roof, and let go.
  hung(synth) {
    swarm(synth, 320, 480, 0.2)
  },
  // The string breaks, and it is on its way.
  snapped(synth) {
    noise(synth, { from: 3000, to: 1200, length: 0.03, loud: 0.3 })
    tone(synth, { from: 1500, to: 420, after: 0.02, length: 0.26, loud: 0.14 })
  },
  fling(synth) {
    noise(synth, { from: 900, to: 2600, length: 0.16, loud: 0.24 })
    swarm(synth, 330, 170, 0.18)
  },
  tired(synth) {
    swarm(synth, 260, 90, 0.4)
  },
  crash(synth) {
    tone(synth, { from: 120, to: 45, length: 0.24, loud: 0.5 })
    noise(synth, { from: 800, to: 300, length: 0.14, loud: 0.3 })
    // It was honey, after all.
    const smack = { length: 0.1, loud: 0.14 }
    tone(later(synth, 0.06), { from: 300, to: 520, ...smack })
  },
}
