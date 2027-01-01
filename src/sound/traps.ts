import type { TrapName } from "@/src/sim/traps"
import type { TrapAct } from "@/src/sim/traps/trap"
import { evened } from "./levels"
import { glow, tinkle } from "./glass"
import {
  beats,
  breath,
  chimes,
  click,
  creak,
  flap,
  flick,
  gulp,
  jingle,
  knock,
  squeak,
  thump,
} from "./materials"
import { pitchOf } from "./scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * The traps. The wind-up of each lasts as long as it takes, and is its own: it is all
 * that one has to know them by. A blow on one is answered by what it is made of.
 */

type TrapVoice = Readonly<{
  windup: (synth: Synth) => void
  strike: (synth: Synth) => void
  blow: (synth: Synth) => void
}>

const CHOIR = ["D4", "F4", "A4", "C5"]

const VOICES: Readonly<Record<TrapName, TrapVoice>> = {
  choir: {
    // It was struck too early. It draws breath through its nose, and won't be kind.
    windup(synth) {
      const hum = { attack: 0.68, length: 0.14, loud: 0.17 }
      const wobble = { rate: 12, depth: 17 }
      tone(synth, { from: 330, to: 466, wobble, ...hum })
      tone(synth, { from: 349, to: 494, wobble, ...hum })
      bell(synth, { pitch: 330, length: 0.5, loud: 0.17, bent: 0.05 })
    },
    strike(synth) {
      for (const from of [880, 932, 1245]) {
        const wobble = { rate: 23, depth: 38 }
        const shape = { attack: 0.01, hold: 0.1, length: 0.3, loud: 0.13 }
        tone(synth, { type: "triangle", from, wobble, ...shape })
      }
      noise(synth, { from: 1500, q: 2, length: 0.3, loud: 0.26 })
    },
    blow(synth) {
      const pitch = pitchOf(CHOIR[Math.floor(Math.random() * CHOIR.length)])
      bell(synth, { pitch, length: 0.9, loud: 0.3 })
    },
  },
  lens: {
    // A finger on the rim of a very large glass.
    windup(synth) {
      const swell = { attack: 0.66, length: 0.13, loud: 0.17 }
      tone(synth, { from: 587, to: 1175, ...swell })
      tone(synth, { from: 591, to: 1190, ...swell })
      noise(synth, { from: 1175, to: 2350, q: 9, ...swell })
    },
    strike(synth) {
      const sizzle = { attack: 0.02, hold: 0.24, length: 0.24 }
      noise(synth, { from: 1400, to: 900, q: 0.7, loud: 0.22, ...sizzle })
      tone(synth, { from: 294, to: 262, loud: 0.2, ...sizzle })
    },
    blow(synth) {
      bell(synth, { pitch: vary(988, 0.03), length: 0.5, loud: 0.22 })
      creak(synth, { from: 260, to: 390, after: 0.05, loud: 0.26 })
    },
  },
  overboil: {
    // The lid rattles, slowly and then hardly to be told apart.
    windup(synth) {
      for (const [i, after] of beats(21, 1.45, 1.8).entries()) {
        const pitch = i % 2 ? 740 : 622
        bar(synth, {
          pitch: vary(pitch, 0.02),
          after,
          length: 0.05,
          loud: 0.17 + i * 0.006,
        })
      }
      for (const [i, after] of beats(6, 1.3, 1.4).entries()) {
        gulp(synth, { from: 150 + i * 22, to: 300 + i * 40, after, loud: 0.3 })
      }
    },
    strike(synth) {
      for (const after of beats(7, 0.9, 0.8)) {
        const from = vary(140, 0.2)
        gulp(synth, { from, to: from * 1.9, after, length: 0.11, loud: 0.34 })
      }
      const pour = { attack: 0.2, hold: 0.3, length: 0.6, loud: 0.3 }
      noise(synth, { filter: "lowpass", from: 500, to: 900, ...pour })
    },
    blow(synth) {
      // The tap, and it runs off.
      squeak(synth, { from: 640, to: 880, length: 0.12, loud: 0.26 })
      for (const [i, after] of beats(6, 0.6, 0.7).entries()) {
        const at = 0.2 + after
        gulp(synth, { from: 390 - i * 40, to: 210, after: at, loud: 0.2 })
      }
    },
  },
  proofreader: {
    // It clicks its tongue once, and sharpens what it will say.
    windup(synth) {
      noise(synth, {
        from: 1500,
        attack: 0.002,
        length: 0.045,
        loud: 0.62,
        q: 2,
      })
      for (const [i, after] of [0.2, 0.36, 0.5, 0.62, 0.72].entries()) {
        const [from, to] = i % 2 ? [1900, 1100] : [1100, 1900]
        const scratch = { after, attack: 0.04, length: 0.06, q: 5 }
        noise(synth, { from, to, loud: 0.56, ...scratch })
      }
    },
    strike(synth) {
      const stroke = { attack: 0.02, length: 0.24 }
      noise(synth, { from: 2300, to: 800, q: 1.6, loud: 0.42, ...stroke })
      knock(synth, { pitch: 520, loud: 0.34, after: 0.2 })
    },
    blow(synth) {
      flap(synth, { pitch: 1200, loud: 0.34 })
      click(synth, { pitch: 700, loud: 0.24, length: 0.06 })
    },
  },
  quarterhand: {
    // Two slow ticks, and a cog that is wound up tooth by tooth.
    windup(synth) {
      knock(synth, { pitch: 660, loud: 0.34 })
      knock(synth, { pitch: 494, loud: 0.34, after: 0.21 })
      for (const [i, after] of beats(9, 0.4, 0.9).entries()) {
        const pitch = 350 + i * 34
        click(synth, { pitch, loud: 0.24, after: 0.4 + after })
      }
    },
    strike(synth) {
      const sweep = { attack: 0.09, length: 0.16, loud: 0.46, q: 1 }
      noise(synth, { from: 300, to: 760, ...sweep })
      thump(later(synth, 0.2), 66, 0.62, 0.2, 0.4)
      bar(synth, { pitch: 208, after: 0.2, length: 0.4, loud: 0.26 })
    },
    blow(synth) {
      bar(synth, { pitch: vary(311, 0.03), length: 0.42, loud: 0.42 })
      for (const after of beats(5, 0.24)) {
        click(synth, { pitch: 480, loud: 0.17, after: 0.06 + after })
      }
    },
  },
  letters: {
    // Paper rustles all along a row, faster and faster, and wants out.
    windup(synth) {
      for (const [i, after] of beats(11, 0.9, 1.7).entries()) {
        flap(synth, {
          pitch: 1100 + i * 90,
          loud: 0.24 + i * 0.018,
          after,
          length: 0.06,
        })
      }
      squeak(synth, { from: 620, to: 930, loud: 0.3, after: 0.62 })
    },
    strike(synth) {
      for (const [i, after] of beats(10, 0.8).entries())
        flap(synth, { pitch: 900 + (i % 3) * 210, loud: 0.38, after })
    },
    blow(synth) {
      flap(synth, { pitch: 1500, loud: 0.42, length: 0.1 })
      click(synth, { pitch: 700, loud: 0.2, after: 0.03 })
    },
  },
  rug: {
    // It sniffs, has had enough, and its fringe goes up.
    windup(synth) {
      for (const [i, after] of [0, 0.17, 0.34].entries()) {
        const sniff = { after, attack: 0.05, length: 0.045, loud: 0.62, q: 3 }
        noise(synth, { from: 800 + i * 190, to: 1300 + i * 260, ...sniff })
      }
      const lift = { after: 0.5, attack: 0.24, length: 0.1, loud: 0.5 }
      noise(synth, { from: 280, to: 900, q: 0.9, ...lift })
      creak(synth, { from: 130, to: 210, ...lift, loud: 0.34 })
    },
    strike(synth) {
      for (const [i, after] of beats(6, 0.7).entries()) {
        flap(synth, {
          pitch: 430 + (i % 2) * 120,
          loud: 0.42,
          after,
          length: 0.12,
        })
      }
      thump(synth, 70, 0.34, 0.14, 0.2)
    },
    blow(synth) {
      flap(synth, { pitch: 620, loud: 0.5, length: 0.14 })
      knock(synth, { pitch: 230, loud: 0.26 })
    },
  },
  snapfolio: {
    // Pages as large as a bed, and it holds its breath.
    windup(synth) {
      for (const after of [0, 0.15]) {
        const page = { after, attack: 0.08, length: 0.08, loud: 0.46, q: 0.9 }
        noise(synth, { from: 620 + after * 900, to: 1500, ...page })
      }
      const held = { after: 0.3, attack: 0.3, length: 0.08 }
      breath(synth, { from: 260, to: 900, loud: 0.46, ...held })
      tone(synth, { from: 110, to: 233, loud: 0.3, ...held })
    },
    strike(synth) {
      thump(synth, 52, 0.76, 0.26, 0.5)
      noise(synth, { from: 900, to: 260, q: 0.5, length: 0.14, loud: 0.5 })
    },
    blow(synth) {
      thump(synth, 118, 0.34, 0.1, 0.3)
      flick(synth, { pitch: 1300, loud: 0.34, after: 0.04 })
    },
  },
  toaster: {
    // It ticks, and can hardly wait.
    windup(synth) {
      for (const [i, after] of beats(12, 1.05, 1.9).entries()) {
        bar(synth, { pitch: 988, after, length: 0.035, loud: 0.26 + i * 0.008 })
        click(synth, { pitch: 1300, loud: 0.12, after })
      }
      const glows = { attack: 0.85, length: 0.18, loud: 0.13, cutoff: 500 }
      tone(synth, { type: "sawtooth", from: 98, to: 147, ...glows })
    },
    strike(synth) {
      const wobble = { rate: 26, depth: 60 }
      const spring = { attack: 0.003, length: 0.3, loud: 0.34, wobble }
      tone(synth, { type: "triangle", from: 440, to: 880, ...spring })
      bell(synth, { pitch: pitchOf("D6"), length: 0.7, loud: 0.2 })
      noise(synth, { from: 900, length: 0.08, loud: 0.3 })
    },
    blow: (synth) => {
      click(synth, { pitch: 420, loud: 0.42, length: 0.06 })
      bar(synth, { pitch: 740, length: 0.16, loud: 0.2 })
    },
  },
  tolledfloor: {
    // One toll, low and large. Then the hinges, all along the floor.
    windup(synth) {
      bell(synth, { pitch: pitchOf("D4"), length: 0.9, loud: 0.42 })
      for (const [i, after] of [0.42, 0.58, 0.74, 0.88].entries()) {
        const from = 330 + i * 60
        const hinge = { after, attack: 0.05, length: 0.06, loud: 0.42 }
        creak(synth, { from, to: from * 1.3, ...hinge })
      }
    },
    strike(synth) {
      for (const after of [0, 0.05, 0.11]) {
        flap(synth, { pitch: 700, loud: 0.34, after })
      }
      tinkle(synth, 4, 0.05)
      tone(synth, { from: 262, to: 98, length: 0.34, loud: 0.26 })
    },
    blow: (synth) =>
      bell(synth, { pitch: pitchOf("F4"), length: 1.1, loud: 0.42 }),
  },
  tomes: {
    // A shelf that gives way: one long creak, that ends in nothing under it.
    windup(synth) {
      creak(synth, {
        from: 330,
        to: 118,
        attack: 0.34,
        length: 0.18,
        loud: 0.72,
      })
      for (const [i, after] of [0.4, 0.52, 0.62].entries()) {
        knock(synth, { pitch: 270 - i * 30, loud: 0.34, after, length: 0.06 })
      }
    },
    strike(synth) {
      thump(synth, 62, 0.56, 0.18, 0.3)
      noise(synth, { from: 800, to: 300, q: 0.6, length: 0.12, loud: 0.36 })
    },
    blow(synth) {
      thump(synth, 105, 0.34, 0.12, 0.3)
      creak(synth, { from: 220, to: 300, after: 0.04, loud: 0.3 })
    },
  },
  cuckoo: {
    // The works whirr, it clears its throat, and calls the hour.
    windup(synth) {
      for (const [i, after] of beats(10, 0.36, 1.3).entries()) {
        click(synth, { pitch: 380 + i * 14, loud: 0.2, after })
      }
      const call = { attack: 0.03, hold: 0.05, loud: 0.36 }
      tone(synth, { from: 660, after: 0.4, length: 0.07, ...call })
      tone(synth, { from: 523, after: 0.59, length: 0.1, ...call })
    },
    strike(synth) {
      const spring = { rate: 21, depth: 50 }
      const shot = { attack: 0.004, length: 0.4, loud: 0.3, wobble: spring }
      tone(synth, { type: "triangle", from: 294, to: 587, ...shot })
      flap(synth, { pitch: 1100, loud: 0.4, length: 0.16 })
    },
    blow(synth) {
      knock(synth, { pitch: 392, loud: 0.38 })
      jingle(synth, 3, 0.1)
    },
  },
  express: {
    // It lets off steam, whistles, and sets off slowly.
    windup(synth) {
      const steam = { attack: 0.04, hold: 0.1, length: 0.16, loud: 0.4 }
      noise(synth, { from: 2600, to: 1500, q: 0.7, ...steam })
      const whistle = { after: 0.34, attack: 0.03, hold: 0.12, length: 0.1 }
      tone(synth, { from: 988, to: 1047, loud: 0.17, ...whistle })
      tone(synth, { from: 1175, to: 1245, loud: 0.14, ...whistle })
      for (const [i, after] of [0.62, 0.78, 0.9].entries()) {
        const puff = { after, attack: 0.012, length: 0.07, q: 0.9 }
        noise(synth, { from: 420 + i * 70, to: 260, loud: 0.5, ...puff })
      }
    },
    strike(synth) {
      for (const [i, after] of beats(8, 0.9, 1.3).entries()) {
        const puff = { after, attack: 0.01, length: 0.06, q: 0.9 }
        noise(synth, { from: i % 2 ? 460 : 620, loud: 0.38, ...puff })
        click(synth, { pitch: 260, loud: 0.14, after: after + 0.03 })
      }
    },
    blow(synth) {
      bar(synth, { pitch: vary(247, 0.03), length: 0.4, loud: 0.42 })
      squeak(synth, { from: 1245, to: 880, after: 0.06, loud: 0.24 })
    },
  },
  mirror: {
    // The same blow, but from its end to its beginning.
    windup(synth) {
      const back = { attack: 0.48, length: 0.06 }
      noise(synth, { from: 500, to: 2300, q: 1.4, loud: 0.36, ...back })
      tone(synth, { from: 1319, to: 659, loud: 0.17, ...back })
      tone(synth, { from: 1329, to: 655, loud: 0.12, ...back })
    },
    strike(synth) {
      noise(synth, { from: 2300, to: 600, q: 1.1, length: 0.18, loud: 0.42 })
      bell(synth, { pitch: 659, length: 0.4, loud: 0.24 })
    },
    blow(synth) {
      bell(synth, { pitch: vary(1319, 0.02), length: 0.7, loud: 0.26 })
      bell(synth, { pitch: vary(1397, 0.02), length: 0.5, loud: 0.12 })
    },
  },
  needle: {
    // The thread is pulled tight, and sings higher the tighter it is.
    windup(synth) {
      const tight = { attack: 0.5, length: 0.12 }
      const wobble = { rate: 31, depth: 14 }
      tone(synth, { from: 392, to: 1047, loud: 0.24, wobble, ...tight })
      for (const [i, after] of [0.3, 0.45, 0.57, 0.66].entries()) {
        flick(synth, { pitch: 2300 + i * 300, loud: 0.42, after })
      }
    },
    strike(synth) {
      flick(synth, { pitch: 3000, loud: 0.42 })
      const pull = { attack: 0.05, length: 0.2, loud: 0.3, q: 3 }
      noise(synth, { from: 900, to: 2300, ...pull })
      tone(synth, { from: 1047, to: 1319, length: 0.12, loud: 0.13 })
    },
    blow(synth) {
      bar(synth, { pitch: vary(1175, 0.03), length: 0.3, loud: 0.3 })
      flap(synth, { pitch: 500, loud: 0.26, after: 0.04 })
    },
  },
  usher: {
    // Two taps on the shoulder, and a cough behind the hand.
    windup(synth) {
      for (const after of [0, 0.13]) {
        thump(later(synth, after), 150, 0.3, 0.07, 0.15)
      }
      for (const [i, after] of [0.29, 0.43].entries()) {
        const cough = { after, attack: 0.02, length: 0.08 }
        noise(synth, {
          from: 560 - i * 90,
          to: 380,
          q: 1.6,
          loud: 0.6,
          ...cough,
        })
        const chest = { from: 175 - i * 15, to: 117, loud: 0.3, ...cough }
        tone(synth, { type: "triangle", ...chest })
      }
    },
    strike(synth) {
      flap(synth, { pitch: 900, loud: 0.4, length: 0.12 })
      thump(later(synth, 0.1), 78, 0.6, 0.2, 0.2)
    },
    blow(synth) {
      // The bell pull, and far away somebody hears it.
      flap(synth, { pitch: 700, loud: 0.26 })
      bell(later(synth, 0.08), { pitch: 784, length: 0.6, loud: 0.24 })
    },
  },
  hotoven: {
    // Its latch lifts, its hinge complains, and behind it the fire draws air.
    windup(synth) {
      click(synth, { pitch: 294, loud: 0.42, length: 0.07 })
      const slowly = { after: 0.1, attack: 0.6, length: 0.34 }
      creak(synth, { from: 98, to: 247, loud: 0.42, ...slowly })
      noise(synth, { from: 220, to: 700, q: 0.8, loud: 0.42, ...slowly })
      for (const [i, after] of beats(6, 0.5, 1.4).entries()) {
        flick(synth, { pitch: 900 + i * 90, loud: 0.26, after: 0.5 + after })
      }
    },
    strike(synth) {
      // A roar, and all that spits in it.
      const roar = { attack: 0.05, hold: 0.45, length: 0.4 }
      noise(synth, {
        filter: "lowpass",
        from: 900,
        to: 340,
        loud: 0.5,
        ...roar,
      })
      tone(synth, { type: "triangle", from: 73, to: 58, loud: 0.34, ...roar })
      for (const after of beats(8, 0.75)) {
        flick(synth, { pitch: vary(1500, 0.3), loud: 0.2, after })
      }
    },
    blow(synth) {
      // Shut, with a clang that goes through all of the kitchen.
      thump(synth, 82, 0.6, 0.18, 0.4)
      bell(synth, { pitch: 233, length: 0.9, loud: 0.42, bent: 0.04 })
      click(synth, { pitch: 520, loud: 0.3, after: 0.1, length: 0.05 })
    },
  },
  lastword: {
    // The screws turn, tooth by tooth, and a very large mouth draws breath.
    windup(synth) {
      for (const [i, after] of beats(11, 1.3, 1.5).entries()) {
        knock(synth, { pitch: 165 + i * 11, loud: 0.3, after, length: 0.07 })
      }
      const inwards = { after: 0.5, attack: 1, length: 0.3 }
      breath(synth, { from: 240, to: 1500, loud: 0.42, ...inwards })
      tone(synth, { from: 73, to: 147, loud: 0.34, ...inwards })
    },
    strike(synth) {
      // All of the word at once, and then what it says.
      thump(synth, 44, 0.8, 0.3, 0.5)
      thump(later(synth, 0.03), 87, 0.5, 0.16, 0.8)
      const hush = { after: 0.06, attack: 0.05, hold: 0.16, length: 0.4 }
      noise(synth, { from: 2300, to: 1500, q: 0.8, loud: 0.34, ...hush })
    },
    blow(synth) {
      bar(synth, { pitch: vary(196, 0.03), length: 0.3, loud: 0.42 })
      for (const after of beats(4, 0.2)) {
        click(synth, { pitch: 420, loud: 0.24, after: 0.05 + after })
      }
    },
  },
  snore: {
    // He breathes in through his nose, and his cap flaps. It goes up, and stops.
    windup(synth) {
      const rasp = { rate: 27, depth: 34 }
      const draws = { attack: 0.72, length: 0.1 }
      tone(synth, { from: 62, to: 117, loud: 0.5, wobble: rasp, ...draws })
      noise(synth, { from: 220, to: 760, q: 1.6, loud: 0.6, ...draws })
      for (const [i, after] of beats(9, 0.74, 1.2).entries()) {
        flap(synth, { pitch: 260 + i * 22, loud: 0.3, after, length: 0.05 })
      }
    },
    strike(synth) {
      const gale = { attack: 0.12, hold: 0.9, length: 0.9 }
      noise(synth, { from: 420, to: 900, q: 0.8, loud: 0.42, ...gale })
      noise(synth, { from: 1100, to: 700, q: 5, loud: 0.16, ...gale })
      tone(synth, { from: 587, to: 494, loud: 0.05, ...gale })
      // The slates let go.
      for (const after of [0, 0.05, 0.12]) {
        bar(synth, { pitch: vary(880, 0.08), after, length: 0.07, loud: 0.2 })
      }
    },
    blow(synth) {
      // Right on the nose
      squeak(synth, { from: 330, to: 520, length: 0.14, loud: 0.34 })
      thump(synth, 140, 0.3, 0.08, 0.2)
    },
  },
  upright: {
    // The rope creaks, a strand goes, and another, and the strings hum along.
    windup(synth) {
      creak(synth, { from: 175, to: 262, attack: 0.3, length: 0.2, loud: 0.5 })
      for (const [i, after] of [0.12, 0.34, 0.5, 0.62].entries()) {
        flick(synth, { pitch: 1500 + i * 260, loud: 0.5, after })
      }
      const hum = { attack: 0.5, length: 0.12, loud: 0.12 }
      tone(synth, { from: 147, to: 156, ...hum })
      tone(synth, { from: 220, to: 233, ...hum })
    },
    // It falls, and all that is loose in it goes along.
    strike(synth) {
      noise(synth, {
        from: 1100,
        to: 300,
        q: 1,
        attack: 0.16,
        length: 0.08,
        loud: 0.4,
      })
      tone(synth, {
        from: 440,
        to: 110,
        attack: 0.05,
        length: 0.18,
        loud: 0.16,
      })
    },
    blow(synth) {
      click(synth, { pitch: 520, loud: 0.4, length: 0.05 })
      for (const after of beats(7, 0.3, 0.8)) {
        click(synth, { pitch: 340, loud: 0.2, after: 0.05 + after })
      }
    },
  },
  blot: {
    // The pot creaks on its rope and tips, and gulps itself empty, quicker and quicker.
    windup(synth) {
      creak(synth, { from: 300, to: 170, attack: 0.18, loud: 0.3 })
      for (const [i, after] of beats(8, 0.68, 0.75).entries()) {
        const at = 0.22 + after
        const from = 330 - i * 26
        gulp(synth, { from, to: from * 0.55, after: at, loud: 0.34 })
      }
      const pour = { after: 0.3, attack: 0.5, length: 0.14, loud: 0.3 }
      noise(synth, { filter: "lowpass", from: 260, to: 800, ...pour })
    },
    strike(synth) {
      thump(synth, 58, 0.6, 0.24, 0.5)
      const surge = { attack: 0.16, hold: 0.1, length: 0.6, loud: 0.42 }
      noise(synth, { filter: "lowpass", from: 900, to: 240, ...surge })
      tone(synth, {
        from: 73,
        to: 110,
        wobble: { rate: 9, depth: 7 },
        ...surge,
      })
    },
    blow(synth) {
      gulp(synth, { from: 220, to: 90, loud: 0.4 })
    },
  },
  yawn: {
    // A yawn of stone, so wide that one has to yawn along.
    windup(synth) {
      const wide = { attack: 0.42, hold: 0.04, length: 0.2 }
      const wobble = { rate: 7, depth: 9 }
      tone(synth, { from: 98, to: 220, loud: 0.42, wobble, ...wide })
      breath(synth, { from: 260, to: 900, loud: 0.5, ...wide })
      creak(synth, { from: 90, to: 165, after: 0.06, attack: 0.3, loud: 0.3 })
    },
    strike(synth) {
      for (const [i, after] of [0, 0.13, 0.26].entries()) {
        thump(later(synth, after), 88 + i * 12, 0.44, 0.1, 0.9)
      }
    },
    blow(synth) {
      // An alarm clock.
      for (const after of beats(9, 0.42)) {
        bell(synth, { pitch: 1175, after, length: 0.09, loud: 0.2 })
      }
    },
  },
}

const ofAny: Partial<Record<TrapAct, (synth: Synth, trap: TrapName) => void>> =
  {
    right(synth) {
      bell(synth, { pitch: pitchOf("A5"), length: 1.1, loud: 0.24 })
      glow(synth, pitchOf("E5"), 0.12)
    },
    // All keys at once, and the springs of the bed.
    lands(synth) {
      thump(synth, 50, 0.8, 0.26, 0.4)
      for (const [i, note] of ["D3", "F3", "A3", "C4", "E4", "A4"].entries()) {
        const pitch = pitchOf(note)
        const after = i * 0.012
        bell(synth, { pitch, after, length: 1.6 - i * 0.1, loud: 0.17 })
      }
      const wobble = { rate: 13, depth: 70 }
      const spring = { after: 0.03, attack: 0.01, length: 0.5, wobble }
      tone(synth, {
        type: "triangle",
        from: 175,
        to: 440,
        loud: 0.26,
        ...spring,
      })
    },
    // The cuckoo counts along, and the ink comes on, wave after wave.
    tick(synth, trap) {
      if (trap === "blot") {
        const roll = { attack: 0.2, hold: 0.04, length: 0.34 }
        noise(synth, {
          filter: "lowpass",
          from: vary(300, 0.2),
          to: 620,
          loud: 0.26,
          ...roll,
        })
        gulp(synth, { from: vary(120, 0.2), to: 64, after: 0.2, loud: 0.26 })
        return
      }
      bell(synth, { pitch: pitchOf("E5"), length: 0.25, loud: 0.2 })
    },
    // Something is gone, and all that was in it.
    lost(synth) {
      gulp(synth, { from: 260, to: 70, length: 0.2, loud: 0.4 })
      tinkle(later(synth, 0.06), 4, 0.05)
    },
    prize(synth, trap) {
      // Gold under the rug, and silver on the shelves.
      jingle(synth, trap === "rug" ? 7 : 4, 0.13)
      tinkle(later(synth, 0.05), 3, 0.05)
    },
    solved(synth) {
      ;["D5", "F5", "A5", "D6"].forEach((note, i) => {
        const pitch = pitchOf(note)
        bell(later(synth, i * 0.11), { pitch, length: 1.4, loud: 0.2 })
      })
      // The four of them stay for a while.
      chimes(later(synth, 0.5), ["D4", "A4"], 0, 0.12, 1.8)
    },
    woke(synth) {
      // Breakfast! For everybody, whether they are up or not.
      for (const [i, note] of ["D4", "A4", "D4", "A4", "D5"].entries()) {
        const pitch = pitchOf(note)
        const after = i * 0.17
        bell(synth, { pitch, after, length: 0.7, loud: 0.36, bent: 0.02 })
      }
    },
  }

export const soundOfTrap = (synth: Synth, trap: TrapName, act: TrapAct) => {
  if (act === "windup") VOICES[trap].windup(evened(synth, `trap ${trap}`))
  else if (act === "strike" || act === "blow") {
    VOICES[trap][act](synth)
  } else ofAny[act]?.(synth, trap)
}
