import type { SpellName } from "@/src/sim/spells"
import type { Deed } from "@/src/sim/spells/spell"
import { glow, tinkle } from "./glass"
import {
  beats,
  boing,
  breath,
  chimes,
  click,
  creak,
  flap,
  flick,
  gulp,
  knock,
  pop,
  squeak,
  thump,
} from "./materials"
import { pitchOf } from "./scale"
import { bar, later, noise, type Synth, tone } from "./synth"

type Sound = (synth: Synth) => void

/** A sheet is turned on a lectern, and there is something on it. */
const found: Sound = (synth) => {
  const page = { attack: 0.09, length: 0.17, loud: 0.42, q: 0.8 }
  noise(synth, { from: 620, to: 1700, ...page })
  chimes(later(synth, 0.24), ["D5", "A5"], 0.13, 0.17, 0.8)
}
const taken: Sound = (synth) => {
  flap(synth, { pitch: 1100, loud: 0.42 })
  chimes(later(synth, 0.05), ["D5", "A5", "D6"], 0.08, 0.13, 0.7)
}
/** Two that rise, a third apart: smaller than those of a knack. */
const ready: Sound = (synth) => {
  bar(synth, { pitch: pitchOf("F5"), length: 0.13, loud: 0.12 })
  bar(synth, { pitch: pitchOf("A5"), after: 0.09, length: 0.24, loud: 0.12 })
}
/** A candle that goes "fft". */
const failed: Sound = (synth) => {
  noise(synth, { from: 1300, to: 420, attack: 0.012, length: 0.13, loud: 0.46 })
  flick(synth, { pitch: 900, loud: 0.17, after: 0.15 })
}

/** Pipes of an organ, one on top of the other. */
const organ = (synth: Synth, notes: readonly string[], length: number) => {
  for (const note of notes) {
    const from = pitchOf(note)
    const pipe = { attack: 0.04, hold: 0.12, length, loud: 0.17 }
    tone(synth, { type: "square", from, cutoff: from * 4, ...pipe })
    tone(synth, { from: from / 2, ...pipe })
  }
}

type Own = Readonly<
  Record<"cast" | "came" | "worked" | "struck" | "ended", Sound>
>

const SPELLS: Readonly<Record<SpellName, Own>> = {
  afraidOfItsShadow: {
    /** Something gets up that has lain there all day. */
    cast(synth) {
      tone(synth, { from: 87, to: 175, attack: 0.24, length: 0.2, loud: 0.42 })
      breath(synth, { from: 300, to: 900, attack: 0.2, loud: 0.36 })
      creak(synth, { from: 110, to: 165, after: 0.12, length: 0.12, loud: 0.3 })
    },
    came: (synth) => breath(synth, { from: 300, to: 700, loud: 0.3 }),
    worked: (synth) => breath(synth, { from: 300, to: 700, loud: 0.3 }),
    /** The blow of its owner, an octave down. */
    struck(synth) {
      thump(synth, 55, 0.66, 0.26, 0.3)
      tone(synth, { from: 175, to: 65, length: 0.24, loud: 0.34 })
    },
    /** It lies down again, and sighs. */
    ended(synth) {
      breath(synth, { from: 800, to: 260, attack: 0.08, loud: 0.34 })
      tone(synth, { from: 165, to: 82, attack: 0.06, length: 0.3, loud: 0.26 })
    },
  },
  flightOfStools: {
    /** Small feet in slippers, that come running. */
    cast(synth) {
      for (const [i, after] of beats(7, 0.32, 0.86).entries())
        knock(synth, { pitch: 294 + (i % 2) * 65, loud: 0.3, after })
    },
    /** Somebody has stepped on a cushion. */
    came(synth) {
      flap(synth, { pitch: 520, loud: 0.42 })
      squeak(synth, { from: 392, to: 587, length: 0.07, loud: 0.3 })
    },
    worked: (synth) => knock(synth, { pitch: 294, loud: 0.4 }),
    struck(synth) {
      knock(synth, { pitch: 196, loud: 0.62, length: 0.12 })
      flap(synth, { pitch: 420, loud: 0.42 })
    },
    ended(synth) {
      knock(synth, { pitch: 330, loud: 0.26 })
      knock(synth, { pitch: 262, loud: 0.2, after: 0.07 })
    },
  },
  secondBestTeeth: {
    /** They rattle in their glass, faster and faster. */
    cast(synth) {
      for (const [i, after] of beats(9, 0.42, 0.86).entries())
        bar(synth, {
          pitch: 1175 + (i % 3) * 140,
          after,
          length: 0.06,
          loud: 0.14 + i * 0.01,
        })
      gulp(synth, { from: 220, to: 440, after: 0.2, loud: 0.3 })
    },
    /** Out of the water. */
    came(synth) {
      noise(synth, { from: 500, to: 1500, length: 0.16, loud: 0.42, q: 0.7 })
      pop(synth, { pitch: 262, loud: 0.42 })
    },
    /** Clack. */
    worked(synth) {
      click(synth, { pitch: 1050, loud: 0.62 })
      knock(synth, { pitch: 523, loud: 0.6 })
      knock(synth, { pitch: 440, loud: 0.3, after: 0.08 })
    },
    struck(synth) {
      thump(synth, 65, 0.66, 0.24, 0.4)
      knock(synth, { pitch: 262, loud: 0.66, length: 0.14 })
      for (const after of [0.2, 0.32, 0.44])
        knock(synth, { pitch: 349, loud: 0.24, after })
    },
    /** I beg your pardon. */
    ended(synth) {
      const burp = { attack: 0.02, length: 0.24, loud: 0.42, cutoff: 700 }
      const wobble = { rate: 31, depth: 30 }
      tone(synth, { type: "square", from: 98, to: 131, ...burp, wobble })
      pop(synth, { pitch: 294, loud: 0.3, after: 0.24 })
    },
  },
  paperDart: {
    cast(synth) {
      // Three quick creases, and off it goes.
      for (const [i, after] of [0, 0.055, 0.1].entries()) {
        flick(synth, { pitch: 900 + i * 260, loud: 0.62, after })
      }
      breath(synth, {
        from: 900,
        to: 1900,
        after: 0.12,
        attack: 0.03,
        loud: 0.34,
      })
    },
    came: (synth) => flap(synth, { pitch: 1300, loud: 0.42 }),
    worked(synth) {
      for (const after of beats(5, 0.2))
        flick(synth, { pitch: 1100, loud: 0.42, after })
    },
    struck(synth) {
      flick(synth, { pitch: 1500, loud: 0.62 })
      knock(synth, { pitch: 330, loud: 0.5 })
    },
    /** The sheet is torn. */
    ended(synth) {
      for (const [i, after] of beats(6, 0.15).entries()) {
        noise(synth, {
          from: 900 + i * 120,
          after,
          length: 0.025,
          loud: 0.42,
          q: 1.8,
        })
      }
    },
  },
  takeItBack: {
    /** Glass breaks, played backwards: it swells, and is whole. */
    cast(synth) {
      for (const [i, after] of [0, 0.05, 0.1, 0.14].entries()) {
        const swell = { after, attack: 0.13, length: 0.02, loud: 0.1 }
        tone(synth, { from: [1397, 1175, 1568, 1760][i], ...swell })
      }
      noise(synth, {
        from: 700,
        to: 1900,
        attack: 0.24,
        length: 0.02,
        loud: 0.26,
      })
    },
    came(synth) {
      const swell = { attack: 0.12, length: 0.03, loud: 0.26 }
      tone(synth, { from: 440, to: 880, ...swell })
    },
    worked: (synth) => glow(synth, pitchOf("A5"), 0.24, 0.3),
    struck(synth) {
      bar(synth, { pitch: 988, length: 0.24, loud: 0.24 })
      tinkle(synth, 3, 0.09)
      thump(synth, 118, 0.42, 0.1, 0.3)
    },
    ended: (synth) => click(synth, { pitch: 700, loud: 0.24 }),
  },
  springCabbage: {
    cast(synth) {
      squeak(synth, {
        from: 294,
        to: 660,
        attack: 0.05,
        length: 0.14,
        loud: 0.42,
      })
      flap(synth, { pitch: 620, loud: 0.34 })
    },
    came(synth) {
      for (const [i, after] of [0, 0.07, 0.13].entries()) {
        squeak(synth, {
          from: 330 + i * 70,
          to: 440 + i * 90,
          after,
          length: 0.05,
          loud: 0.3,
        })
      }
    },
    worked(synth) {
      boing(synth, { from: 131, to: 440, length: 0.42, loud: 0.62, rate: 12 })
      flap(synth, { pitch: 800, loud: 0.42 })
    },
    struck(synth) {
      thump(synth, 82, 0.62, 0.18, 0.2)
      boing(synth, { from: 175, to: 262, length: 0.24, loud: 0.34, rate: 16 })
    },
    ended(synth) {
      for (const after of [0, 0.09, 0.2])
        flap(synth, { pitch: 620, loud: 0.34, after })
    },
  },
  stillLife: {
    /** A frame knocks against a wall, and then all goes dull. */
    cast(synth) {
      knock(synth, { pitch: 220, loud: 0.62 })
      knock(synth, { pitch: 196, loud: 0.42, after: 0.09 })
      noise(synth, {
        filter: "lowpass",
        from: 1100,
        to: 130,
        after: 0.1,
        attack: 0.05,
        length: 0.4,
        loud: 0.42,
      })
    },
    came: (synth) => knock(synth, { pitch: 262, loud: 0.42 }),
    worked(synth) {
      const dull = { attack: 0.03, length: 0.4, loud: 0.34 }
      tone(synth, { from: 175, to: 87, ...dull })
      click(synth, { pitch: 330, loud: 0.42 })
    },
    struck(synth) {
      knock(synth, { pitch: 165, loud: 0.62, length: 0.14 })
      tinkle(synth, 2, 0.06)
    },
    /** It creaks before it lets go. */
    ended: (synth) =>
      creak(synth, {
        from: 165,
        to: 294,
        attack: 0.16,
        length: 0.1,
        loud: 0.5,
      }),
  },
  downToTheWick: {
    cast(synth) {
      noise(synth, {
        from: 900,
        to: 1900,
        attack: 0.24,
        length: 0.06,
        loud: 0.42,
        q: 1.8,
      })
      tone(synth, { from: 110, to: 165, attack: 0.24, length: 0.1, loud: 0.3 })
    },
    came: (synth) => organ(synth, ["D4"], 0.2),
    worked: (synth) => organ(synth, ["D3", "A3", "D4", "F4"], 0.4),
    struck(synth) {
      organ(synth, ["D3", "A3"], 0.26)
      thump(synth, 58, 0.5, 0.22, 0.2)
    },
    ended(synth) {
      noise(synth, {
        from: 1100,
        to: 330,
        attack: 0.03,
        length: 0.3,
        loud: 0.26,
      })
    },
  },
  somebodysBathtub: {
    /** Something falls from very high up. */
    cast(synth) {
      tone(synth, {
        from: 1318,
        to: 392,
        attack: 0.05,
        length: 0.42,
        loud: 0.2,
      })
    },
    came(synth) {
      thump(synth, 46, 0.72, 0.36, 0.3)
      bar(synth, { pitch: 165, length: 0.7, loud: 0.34 })
      noise(synth, {
        from: 1100,
        to: 330,
        after: 0.05,
        length: 0.36,
        loud: 0.34,
        q: 0.7,
      })
    },
    worked(synth) {
      noise(synth, {
        from: 900,
        to: 420,
        attack: 0.02,
        length: 0.3,
        loud: 0.46,
        q: 0.7,
      })
      gulp(synth, { from: 165, to: 330, after: 0.1, loud: 0.34 })
    },
    struck(synth) {
      bar(synth, { pitch: 196, length: 0.4, loud: 0.5 })
      thump(synth, 62, 0.5, 0.2, 0.3)
    },
    /** And somebody hums on. */
    ended(synth) {
      for (const [i, from] of [196, 220, 175].entries()) {
        const hum = { after: i * 0.17, attack: 0.04, length: 0.14, loud: 0.26 }
        tone(synth, { type: "triangle", from, cutoff: 700, ...hum })
      }
    },
  },
  stitchInTime: {
    /** A thread is pulled off its spool. */
    cast(synth) {
      for (const [i, after] of beats(6, 0.2, 0.8).entries())
        click(synth, { pitch: 700 + i * 90, loud: 0.3, after })
      breath(synth, { from: 900, to: 1700, attack: 0.1, loud: 0.3 })
    },
    came(synth) {
      bar(synth, { pitch: pitchOf("D5"), length: 0.2, loud: 0.2 })
      bar(synth, { pitch: pitchOf("A5"), after: 0.07, length: 0.3, loud: 0.2 })
    },
    /** The thread twitches, and all feel it. */
    worked(synth) {
      boing(synth, { from: 392, to: 330, length: 0.2, loud: 0.3, rate: 24 })
    },
    /** The needle goes through. */
    struck(synth) {
      flick(synth, { pitch: 1500, loud: 0.5 })
      squeak(synth, { from: 523, to: 784, length: 0.06, loud: 0.26 })
    },
    /** It snaps. */
    ended(synth) {
      flick(synth, { pitch: 1100, loud: 0.5 })
      boing(synth, { from: 440, to: 220, length: 0.2, loud: 0.24, rate: 20 })
    },
  },
  wrongWayUp: {
    /** All that is in a globe slides over, and hangs for a moment. */
    cast(synth) {
      tone(synth, { from: 175, to: 440, attack: 0.2, length: 0.12, loud: 0.26 })
      tinkle(synth, 4, 0.08)
    },
    came(synth) {
      thump(synth, 62, 0.5, 0.3, 0.2)
      chimes(synth, ["D6", "A5", "F5", "D5"], 0.07, 0.13, 0.7)
    },
    worked: (synth) => glow(synth, pitchOf("D5"), 0.2, 0.3),
    struck(synth) {
      thump(synth, 73, 0.62, 0.2, 0.3)
      tinkle(synth, 2, 0.06)
    },
    /** And back again. */
    ended(synth) {
      tone(synth, { from: 440, to: 175, attack: 0.05, length: 0.3, loud: 0.26 })
      chimes(synth, ["D5", "F5", "A5"], 0.07, 0.13, 0.7)
    },
  },
}

const ALL = { found, taken, ready, failed }

export const soundOfSpell = (synth: Synth, spell: SpellName, deed: Deed) =>
  ({ ...ALL, ...SPELLS[spell] })[deed](synth)
