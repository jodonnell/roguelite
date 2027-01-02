import { THROW } from "@/src/sim/champions/dandelord"
import { STILL_STEPS, SWELL_STEPS } from "@/src/sim/champions/dingle"
import { COPIES } from "@/src/sim/champions/leaflet"
import type { FoeName } from "@/src/sim/foes"
import { TRICK_OPENS } from "@/src/sim/champions/biter"
import { SWELLS } from "@/src/sim/champions/moonbob"
import { PRESSES } from "@/src/sim/champions/omnibus"
import { ACROSS_STEPS } from "@/src/sim/foes/moonbob"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import {
  beats,
  breath,
  creak,
  flap,
  flick,
  gulp,
  knock,
  pop,
  squeak,
  thump,
} from "../materials"
import { pitchOf } from "../scale"
import { lordVoices } from "./lords"
import { moonbob } from "./moonbob"
import { bell, later, noise, softer, type Synth, tone } from "../synth"

/** What a champion's own attack sounds like, if not like its common one. */
export type TrickVoice = Readonly<{
  windup: (synth: Synth) => void
  strike?: (synth: Synth) => void
}>

const seconds = (steps: number) => steps / STEPS_PER_SECOND

/** Each is the foe's own voice, but grander, and with another beat to it. */
export const trickVoices: Partial<Record<FoeName, TrickVoice>> = {
  ...lordVoices,
  biter: {
    windup(synth) {
      // His heels click as he salutes. Then he creaks open, and snaps open all the way.
      const { rears, opens, snaps } = TRICK_OPENS.first
      const at = (step: number) => step / STEPS_PER_SECOND
      for (const after of [at(rears), at(rears) + 0.08]) {
        knock(synth, { pitch: 370, loud: 0.42, after, length: 0.07 })
        flick(synth, { pitch: 1900, loud: 0.17, after })
      }
      const draws = { after: at(opens), attack: 0.14, length: 0.05 }
      creak(synth, { from: 147, to: 262, loud: 0.42, ...draws })
      const snap = { after: at(snaps), length: 0.12 }
      flap(synth, { pitch: 1300, loud: 0.42, ...snap })
      knock(synth, { pitch: 450, loud: 0.42, ...snap })
      const rings = { after: at(snaps) + 0.04, attack: 0.08, length: 0.14 }
      tone(synth, { from: 440, to: 740, loud: 0.2, ...rings })
    },
  },
  candleback: {
    windup(synth) {
      // Three breaths, each higher than the last, and all its flames flutter.
      for (const [i, after] of [0.13, 0.33, 0.53].entries()) {
        const draws = { after, attack: 0.14, length: 0.05, loud: 0.36 }
        breath(synth, { from: 260 + i * 90, to: 800 + i * 260, ...draws })
        flap(synth, {
          pitch: 640 + i * 210,
          after: after + 0.06,
          length: 0.05,
          loud: 0.42,
        })
      }
      // Then it holds it, and makes a wish.
      const wish = { length: 0.16, loud: 0.17, bent: 0.02 }
      bell(synth, { pitch: 1180, after: 0.78, ...wish })
      bell(synth, { pitch: 1570, after: 0.84, ...wish })
    },
    strike(synth) {
      noise(synth, {
        from: 1700,
        to: 380,
        attack: 0.02,
        length: 0.42,
        loud: 0.42,
      })
    },
  },
  dandelord: {
    windup(synth) {
      // He creaks as he bends, draws a long breath, and squeaks as he lets go.
      const bends = { after: seconds(THROW.reaches), length: 0.28 }
      creak(synth, { from: 150, to: 260, loud: 0.34, ...bends })
      const swings = { after: seconds(THROW.swings), attack: 0.26 }
      breath(synth, { from: 300, to: 1300, length: 0.08, loud: 0.5, ...swings })
      const shuts = { after: seconds(THROW.shuts), attack: 0.03 }
      squeak(synth, { from: 660, to: 990, length: 0.15, loud: 0.34, ...shuts })
    },
    strike: (synth) =>
      flap(synth, { pitch: 900, after: 0, length: 0.08, loud: 0.42 }),
  },
  dingle: {
    windup(synth) {
      // One note, shaken until all of the room hums with it.
      for (const [i, after] of beats(15, 0.76).entries()) {
        const from = pitchOf("G4") * (i % 2 ? 1.5 : 1)
        const shape = { after, attack: 0.004, length: 0.06 }
        tone(synth, {
          type: "triangle",
          from,
          loud: 0.07 + i * 0.017,
          ...shape,
        })
      }
      // And then she holds all of it in.
      const still = { after: seconds(SWELL_STEPS - STILL_STEPS), attack: 0.03 }
      squeak(synth, { from: 520, to: 880, length: 0.16, loud: 0.3, ...still })
    },
    strike: (synth) =>
      bell(synth, { pitch: pitchOf("G5"), length: 0.9, loud: 0.24 }),
  },
  leaflet: {
    windup(synth) {
      // It crumples up small, opens with a clap of paper, and squeaks as it stands on edge.
      flick(synth, { pitch: 1300, after: seconds(COPIES.folds), loud: 0.3 })
      for (const [i, pitch] of [1100, 900, 760].entries())
        flap(synth, {
          pitch,
          after: seconds(COPIES.opens) + i * 0.05,
          length: 0.07,
          loud: 0.5 - i * 0.1,
        })
      const thins = { after: seconds(COPIES.thins), attack: 0.03 }
      squeak(synth, { from: 900, to: 1400, length: 0.14, loud: 0.3, ...thins })
    },
    strike(synth) {
      for (const [i, after] of beats(5, 0.24).entries()) {
        flick(synth, { pitch: 1500 + i * 180, loud: 0.34, after })
      }
    },
  },
  moonbob: {
    windup(synth) {
      // It is wound up as ever, but this time stars hang on it.
      moonbob.windup?.(softer(synth, 0.6), "")
      for (const [i, note] of ["D5", "A5", "F5", "C6", "A5"].entries()) {
        const pitch = pitchOf(note)
        const star = { after: 0.1 + i * 0.16, length: 0.24, loud: 0.17 }
        bell(synth, { pitch, bent: 0.02, ...star })
      }
    },
    strike(synth) {
      // Across, as ever. Then she takes a deep breath up there.
      const across = { attack: 0.7, length: 0.44, loud: 0.42, q: 1.1 }
      noise(synth, { from: 240, to: 640, ...across })
      tone(synth, { from: 52, to: 92, attack: 0.7, length: 0.44, loud: 0.34 })
      const there = ACROSS_STEPS / STEPS_PER_SECOND
      const signs = there + SWELLS.tells / STEPS_PER_SECOND
      const puffs = there + SWELLS.puffs / STEPS_PER_SECOND
      const swells = { after: there, attack: 0.42, length: 0.1, loud: 0.3 }
      squeak(synth, { from: 196, to: 587, ...swells })
      noise(synth, { from: 500, to: 2200, ...swells })
      // The last sign is that of her kind: it rings twice.
      bell(synth, { pitch: 1047, after: signs, length: 0.1, loud: 0.2 })
      bell(synth, {
        pitch: 1568,
        after: signs + 0.07,
        length: 0.2,
        loud: 0.24,
      })
      // And out with all of them.
      const puff = { after: puffs, attack: 0.01, length: 0.24, loud: 0.42 }
      noise(synth, { from: 2400, to: 320, ...puff })
      for (const [i, note] of ["A5", "F5", "D5"].entries()) {
        const star = { after: puffs + i * 0.06, length: 0.2, loud: 0.16 }
        bell(synth, { pitch: pitchOf(note), ...star })
      }
      const back = { after: puffs + 0.2, attack: 0.55, length: 0.35, q: 1.1 }
      noise(synth, { from: 560, to: 250, ...back, loud: 0.34 })
    },
  },
  omnibus: {
    windup(synth) {
      // Its covers rattle against each other, faster and faster.
      for (const [i, after] of beats(13, 0.84, 2.1).entries()) {
        flap(synth, {
          pitch: i % 2 ? 520 : 400,
          loud: 0.34 + i * 0.02,
          after,
          length: 0.05,
        })
        tone(synth, {
          from: i % 2 ? 175 : 147,
          to: 98,
          after,
          length: 0.05,
          loud: 0.26,
        })
      }
      // Both its eyes pop out: that is the last sign.
      const pops = PRESSES.tells / STEPS_PER_SECOND
      pop(synth, { pitch: 620, loud: 0.42, after: pops })
      pop(synth, { pitch: 780, loud: 0.42, after: pops + 0.05 })
    },
  },
  overdue: {
    windup(synth) {
      // "Shh", and it is gone. Then it grows, close behind you, and draws breath.
      const hush = { attack: 0.1, hold: 0.16, length: 0.26, loud: 0.32 }
      noise(synth, { from: 1900, to: 1500, ...hush })
      const wobble = { rate: 7, depth: 13 }
      const moan = { after: 0.9, attack: 0.46, length: 0.1, loud: 0.27 }
      tone(synth, { from: 196, to: 440, wobble, ...moan })
      noise(synth, { from: 392, to: 880, q: 6, ...moan })
      const gasp = { after: 1.4, attack: 0.16, length: 0.08, loud: 0.3 }
      noise(synth, { from: 900, to: 2600, ...gasp })
    },
  },
  puddlewick: {
    windup(synth) {
      // She swallows three times, and each of them sits lower.
      for (const [i, after] of [0.13, 0.35, 0.57].entries()) {
        const down = { after, attack: 0.05, length: 0.1, loud: 0.46 }
        gulp(synth, { from: 340 - i * 50, to: 130 - i * 15, ...down })
      }
      // It boils up in her, until she shuts her eyes, and three flames are needles.
      const boils = { after: 0.6, attack: 0.3, length: 0.14, loud: 0.3 }
      tone(synth, {
        from: 98,
        to: 262,
        wobble: { rate: 9, depth: 18 },
        ...boils,
      })
      for (const [i, pitch] of [880, 1100, 1320].entries()) {
        const after = 0.82 + i * 0.03
        bell(synth, { pitch, after, length: 0.18, loud: 0.17, bent: 0.02 })
      }
    },
    strike(synth) {
      for (const after of [0, 0.09, 0.18]) {
        gulp(synth, { from: 210, to: 620, after, length: 0.12, loud: 0.34 })
      }
      noise(synth, { from: 700, to: 300, length: 0.2, loud: 0.3 })
    },
  },
  sloshpot: {
    windup(synth) {
      // Three breaths, and with each the glass around them gets tighter.
      for (const [i, after] of [0.13, 0.35, 0.56].entries()) {
        const draws = { after, attack: 0.15, length: 0.05, loud: 0.42 }
        breath(synth, { from: 260 + i * 60, to: 900 + i * 240, ...draws })
        const skin = { after, attack: 0.16, length: 0.1, loud: 0.3 }
        const wobble = { rate: 5, depth: 20 }
        tone(synth, { from: 98 + i * 33, to: 165 + i * 82, wobble, ...skin })
      }
      // Then he draws back, and it squeaks.
      squeak(synth, {
        from: 392,
        to: 784,
        after: 0.83,
        attack: 0.07,
        length: 0.13,
        loud: 0.34,
      })
    },
    strike(synth) {
      thump(synth, 92, 0.5, 0.2, 0.3)
      gulp(synth, { from: 160, to: 720, length: 0.2, loud: 0.42 })
      noise(synth, {
        from: 900,
        to: 300,
        after: 0.04,
        length: 0.24,
        loud: 0.34,
      })
    },
  },
}

type PairVoice = (synth: Synth, turn: number) => void

/** Two foes at once, so both are heard. `turn` counts what they get ready for. */
export const pairVoices: Readonly<Record<string, PairVoice>> = {
  pincers(synth) {
    // One calls low, and the other answers high, nearer and nearer to each other.
    for (const [i, after] of beats(6, 0.8, 1.3).entries()) {
      const from = i % 2 ? 247 : 165
      const call = { after, attack: 0.03, length: 0.1, loud: 0.34 }
      const type = "sawtooth"
      tone(synth, { type, from, to: from * 1.12, cutoff: 1000, ...call })
      noise(synth, { from: 480, after, length: 0.05, loud: 0.26 })
    }
  },
  lightsOut(synth, turn) {
    if (turn < 1) {
      // An old back creaks upwards, and a pen is licked beside it.
      for (const [i, after] of [0, 0.5, 1].entries()) {
        creak(synth, {
          from: 190 + i * 60,
          to: 300 + i * 90,
          after,
          attack: 0.3,
          length: 0.08,
          loud: 0.5,
        })
        flick(synth, { pitch: 1500, loud: 0.16, after: after + 0.3 })
      }
      return
    }
    // In the dark she draws a breath.
    breath(synth, { from: 300, to: 1300, attack: 0.34, length: 0.1, loud: 0.5 })
    flap(synth, { pitch: 900, loud: 0.3, after: 0.26, length: 0.1 })
  },
  shownOut(synth, turn) {
    if (turn < 1) {
      for (const after of beats(5, 0.9)) {
        flap(synth, { pitch: 760, loud: 0.24, after, length: 0.11 })
      }
      return
    }
    // Wax comes to the boil on the one side, and she draws a breath on the other.
    for (const [i, after] of [0, 0.2, 0.4].entries()) {
      gulp(synth, { from: 180, to: 320 + i * 120, after, loud: 0.34 })
    }
    breath(synth, { from: 320, to: 1200, attack: 0.55, length: 0.1, loud: 0.4 })
  },
  skittles(synth) {
    // The pin knocks on the floor three times, and the pot slops as it is laid down.
    gulp(synth, { from: 170, to: 300, loud: 0.3 })
    for (const [i, after] of [0.14, 0.38, 0.62].entries()) {
      knock(synth, { pitch: 190 + i * 55, loud: 0.46, after, length: 0.1 })
      gulp(synth, {
        from: 200,
        to: 300 + i * 90,
        after: after + 0.08,
        loud: 0.2,
      })
    }
  },
  borrowedHead(synth) {
    // The bell rings faster and faster, and thunder rolls nearer under it.
    for (const [i, after] of beats(7, 1, 1.35).entries()) {
      const pitch = pitchOf("B5") * (1 + i * 0.02)
      bell(synth, { pitch, after, length: 0.14, loud: 0.2, bent: 0.02 })
    }
    const roll = { attack: 0.8, length: 0.3, loud: 0.4, q: 1.2 }
    noise(synth, { from: 90, to: 260, ...roll })
  },
  seedTime(synth) {
    // A deep breath, in which a head of hair rustles.
    const breath = { attack: 0.8, length: 0.16, loud: 0.42, q: 1.4 }
    noise(synth, { from: 300, to: 1300, ...breath })
    for (const after of beats(6, 0.9, 1.2)) {
      noise(synth, { from: 2100, after, length: 0.04, loud: 0.2, q: 3 })
    }
  },
  airMail(synth, turn) {
    if (turn < 2) {
      // A pot is heavy for a book: it beats its covers hard, and ink slops about.
      for (const [i, after] of beats(6, 1.5).entries()) {
        flap(synth, { pitch: 520, loud: 0.36, after, length: 0.12 })
        if (i % 2 === 0) continue
        gulp(synth, { from: 170, to: 260, after: after + 0.08, loud: 0.17 })
      }
      return
    }
    // It hangs still, tips, and is nearly over.
    creak(synth, {
      from: 260,
      to: 620,
      attack: 0.34,
      length: 0.08,
      loud: 0.62,
    })
    for (const after of [0.08, 0.22, 0.33]) {
      gulp(synth, { from: 240, to: 480 + after * 900, after, loud: 0.26 })
    }
  },
  hungHat(synth, turn) {
    if (turn < 2) {
      // Two cords are hauled in, hand over hand, and a lid rattles.
      for (const [i, after] of beats(5, 1.2).entries()) {
        creak(synth, {
          from: 210 + i * 24,
          to: 290 + i * 30,
          after,
          attack: 0.09,
          length: 0.08,
          loud: 0.34,
        })
        knock(synth, {
          pitch: 420,
          after: after + 0.13,
          length: 0.05,
          loud: 0.2,
        })
      }
      return
    }
    // It hangs still, and somebody in there draws a breath.
    breath(synth, {
      from: 320,
      to: 1250,
      attack: 0.42,
      length: 0.08,
      loud: 0.4,
    })
    squeak(synth, { from: 620, to: 1040, after: 0.3, length: 0.14, loud: 0.2 })
  },
  doubles(synth) {
    // "Ready?" says the one, and "ready!" the other, and the strings are plucked.
    for (const [i, after] of [0, 0.2, 0.46].entries()) {
      const pitch = [392, 523, 659][i]
      knock(synth, { pitch, after, length: 0.07, loud: 0.34 })
      flap(synth, { pitch: 900, after: after + 0.05, length: 0.06, loud: 0.2 })
    }
  },
  fitting(synth) {
    // The tape clicks out along the floor, and a sole slaps in time.
    for (const [i, after] of beats(8, 0.74).entries()) {
      flick(synth, { pitch: 1500 + i * 60, after, loud: 0.2 })
      if (i % 2) knock(synth, { pitch: 150, after, length: 0.08, loud: 0.42 })
    }
  },
  torch(synth, turn) {
    if (turn < 2) {
      // A match is struck.
      noise(synth, {
        from: 1500,
        to: 2300,
        attack: 0.1,
        length: 0.05,
        loud: 0.3,
      })
      const flare = { after: 0.16, attack: 0.05, length: 0.24, loud: 0.42 }
      noise(synth, { from: 1100, to: 500, ...flare })
      return
    }
    if (turn === 2) {
      for (const after of beats(6, 1)) {
        flap(synth, { pitch: 700, loud: 0.2, after, length: 0.11 })
      }
      return
    }
    // The flame leans back twice, and then all of it goes.
    for (const [i, after] of [0, 0.15].entries()) {
      const lean = { after, attack: 0.1, length: 0.07, loud: 0.5 }
      noise(synth, { from: 480 + i * 220, to: 1100 + i * 500, ...lean })
      tone(synth, { from: 175 + i * 60, to: 300 + i * 90, ...lean, loud: 0.26 })
    }
  },
}

/** What falls together with a thump, once the two have let go. */
export const pairStrikes: Readonly<Record<string, (synth: Synth) => void>> = {
  pincers(synth) {
    for (const [i, after] of beats(9, 0.9).entries()) {
      const at = later(synth, after)
      thump(at, i % 2 ? 98 : 78, 0.24, 0.07, 0.4)
    }
  },
  skittles(synth) {
    for (const [i, after] of beats(7, 0.8).entries()) {
      const at = later(synth, after)
      thump(at, i % 2 ? 110 : 88, 0.2, 0.06, 0.34)
      if (i % 2) gulp(at, { from: 180, to: 320, loud: 0.16 })
    }
  },
  airMail(synth) {
    tone(synth, {
      from: 880,
      to: 220,
      attack: 0.03,
      length: 0.42,
      loud: 0.17,
    })
  },
  torch(synth) {
    noise(synth, {
      from: 500,
      to: 1100,
      attack: 0.1,
      hold: 0.5,
      length: 0.5,
      loud: 0.26,
    })
  },
}
