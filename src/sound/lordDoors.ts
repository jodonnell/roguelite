import type { RoomName } from "@/src/sim/rooms"
import {
  beats,
  breath,
  click,
  creak,
  flap,
  jingle,
  knock,
  mumble,
  thump,
} from "./materials"
import { pitchOf } from "./scale"
import { bell, later, noise, softer, type Synth, tone, vary } from "./synth"

/*
 * What is heard of a lord through its great door, now and then and quietly, and how
 * that door opens. A door takes away all that is high: so these are dull.
 */

type Behind = Readonly<{
  /** `beat` counts how often it was heard, so that it isn't always the same. */
  through: (synth: Synth, beat: number) => void
  /** What is heard of it once the door gives way. */
  opens: (synth: Synth) => void
}>

/** An organ pipe, some rooms away. */
const pipe = (synth: Synth, note: string, after: number, hold: number) => {
  const shape = { after, attack: 0.12, hold, length: 0.3, cutoff: 620 }
  const from = pitchOf(note)
  tone(synth, { type: "sawtooth", from, loud: 0.2, ...shape })
  tone(synth, { from: from * 2, loud: 0.09, ...shape })
}

const scratches = (synth: Synth, count: number, loud: number) => {
  for (const after of beats(count, count * 0.16)) {
    const from = vary(1500, 0.18)
    const stroke = { after, attack: 0.03, length: vary(0.07, 0.3), loud, q: 3 }
    noise(synth, { from, to: from * 1.3, ...stroke })
  }
}

const behind: Partial<Record<RoomName, Behind>> = {
  bellChamber: {
    /** His bell rocks as he turns over, and now and then he counts. */
    through(synth, beat) {
      if (beat % 3 === 2) {
        jingle(synth, 5, 0.05, 0.17)
        return
      }
      bell(synth, { pitch: pitchOf("D3"), length: 2.2, loud: 0.26, bent: 0.01 })
      for (const after of [0.9, 1.05]) {
        click(synth, { pitch: 420, loud: 0.07, after })
      }
    },
    opens(synth) {
      bell(synth, { pitch: pitchOf("D3"), length: 1.8, loud: 0.4, bent: 0.012 })
    },
  },
  organLoft: {
    /** He holds a low note, and she is of another opinion. */
    through(synth, beat) {
      pipe(synth, "D3", 0, 0.7)
      if (beat % 2 === 0) pipe(synth, "A3", 0.35, 0.4)
      else for (const after of [0.8, 1]) pipe(synth, "Bb4", after, 0.05)
    },
    opens(synth) {
      for (const note of ["D3", "A3", "D4", "F4"]) pipe(synth, note, 0, 0.6)
    },
  },
  dryingLoft: {
    /** Somebody shakes out her feathers, or snores a little. */
    through(synth, beat) {
      if (beat % 2 === 1) {
        breath(synth, {
          from: 260,
          to: 520,
          attack: 0.5,
          length: 0.2,
          loud: 0.2,
        })
        const out = { after: 0.9, attack: 0.1, length: 0.6, loud: 0.16 }
        breath(synth, { from: 480, to: 200, ...out })
        return
      }
      for (const [i, after] of beats(5, 0.7).entries()) {
        flap(synth, { pitch: 640 + i * 30, after, length: 0.13, loud: 0.26 })
      }
    },
    opens(synth) {
      for (const after of beats(7, 0.6, 1.5)) {
        flap(synth, { pitch: 900, after, length: 0.12, loud: 0.3 })
      }
      const honk = { pitch: 330, syllables: 1, after: 0.62, apart: 0.24 }
      mumble(synth, { ...honk, loud: 0.12, cutoff: 1100 })
    },
  },
  topDrawer: {
    /** Somebody opens one drawer after the other, and doesn't find it. */
    through(synth, beat) {
      for (const [i, after] of beats(beat % 2 ? 2 : 3, 1.1).entries()) {
        creak(synth, {
          from: 120 + i * 14,
          to: 160,
          after,
          length: 0.22,
          loud: 0.16,
        })
        knock(synth, { pitch: 190 + i * 30, after: after + 0.27, loud: 0.3 })
      }
    },
    opens(synth) {
      for (const [i, after] of beats(8, 0.7).entries()) {
        knock(synth, { pitch: 180 + i * 34, after, loud: 0.34 })
      }
      jingle(later(synth, 0.74), 3, 0.06)
    },
  },
  weighHouse: {
    /** A chain runs, and something heavy is set down. */
    through(synth, beat) {
      for (const after of beats(beat % 2 ? 4 : 7, 0.6)) {
        click(synth, { pitch: vary(560, 0.12), after, loud: 0.07 })
      }
      thump(later(synth, 0.8), 44, 0.42, 0.34, 0.1)
      creak(synth, { from: 90, to: 74, after: 1.1, length: 0.3, loud: 0.12 })
    },
    opens(synth) {
      for (const after of beats(9, 0.7)) {
        click(synth, { pitch: vary(640, 0.1), after, loud: 0.13 })
      }
      thump(later(synth, 0.74), 40, 0.5, 0.36, 0.2)
    },
  },
  longRoofs: {
    /** Somebody runs past over the slates, and something comes after him. */
    through(synth, beat) {
      for (const after of beats(7, 0.8)) {
        knock(synth, { pitch: 260, after, loud: 0.14 })
      }
      for (const [i, after] of beats(beat % 2 ? 6 : 4, 0.9).entries()) {
        const pitch = pitchOf(["C5", "F5", "A4"][i % 3])
        const kettle = { after: 0.24 + after, length: 0.1, loud: 0.13 }
        bell(synth, { pitch, bent: 0.05, ...kettle })
      }
    },
    opens(synth) {
      for (const after of beats(6, 0.5)) {
        knock(synth, { pitch: 300, after, loud: 0.2 })
      }
      const kettle = { length: 0.3, loud: 0.3, bent: 0.05 }
      bell(synth, { pitch: pitchOf("F5"), after: 0.6, ...kettle })
    },
  },
  wakingRoom: {
    /** He walks up and down. Now and then he stops, and counts, and it is no use. */
    through(synth, beat) {
      for (const after of beats(4, 1.2)) {
        thump(later(synth, after), 84, 0.3, 0.09)
        creak(synth, { from: 130, to: 160, after, length: 0.1, loud: 0.07 })
      }
      if (beat % 2 === 0) return
      const counts = { pitch: 131, syllables: 3, after: 1.5, apart: 0.3 }
      mumble(synth, { ...counts, loud: 0.16, cutoff: 600 })
    },
    opens(synth) {
      breath(synth, { from: 300, to: 620, attack: 0.3, length: 0.3, loud: 0.3 })
      bell(synth, { pitch: pitchOf("G4"), after: 0.5, length: 1, loud: 0.2 })
    },
  },
  longTable: {
    /** He lays the table, and puts one fork straight. */
    through(synth, beat) {
      for (const after of beats(beat % 2 ? 3 : 5, 1.4)) {
        const china = { after, length: 0.14, loud: 0.15, bent: 0.05 }
        bell(synth, { pitch: pitchOf(beat % 2 ? "A4" : "D5"), ...china })
        knock(synth, { pitch: 240, after: after + 0.02, loud: 0.12 })
      }
    },
    opens(synth) {
      const dome = { length: 0.9, loud: 0.34, bent: 0.02 }
      bell(synth, { pitch: pitchOf("D4"), ...dome })
      const ahem = { pitch: 196, syllables: 2, after: 0.5, apart: 0.16 }
      mumble(synth, { ...ahem, loud: 0.16, cutoff: 900 })
    },
  },
  recordHall: {
    /** He writes, and stops, and crosses it out. */
    through(synth, beat) {
      scratches(synth, 7, 0.17)
      if (beat % 2 === 0) return
      const across = { after: 1.5, attack: 0.16, length: 0.12, loud: 0.2, q: 4 }
      noise(synth, { from: 900, to: 1700, ...across })
    },
    opens(synth) {
      scratches(synth, 4, 0.2)
      // Then he puts the pen down.
      knock(synth, { pitch: 210, after: 0.66, loud: 0.26 })
    },
  },
  lastWill: {
    /** She reads to nobody, and puts her seal under it. */
    through(synth, beat) {
      mumble(synth, { pitch: 392, syllables: beat % 2 ? 6 : 4, loud: 0.15 })
      thump(later(synth, 1.1), 120, 0.3, 0.14)
    },
    opens(synth) {
      for (const [i, after] of [0, 0.12, 0.24, 0.36].entries()) {
        click(synth, { pitch: 1100 + i * 200, after, loud: 0.2 })
      }
      mumble(later(synth, 0.5), { pitch: 494, syllables: 2, loud: 0.26 })
    },
  },
}

/**
 * How loud each is made so that all are about as loud: low ones are heard less. They
 * stay behind the music, and are heard over it.
 */
const EVENED: Partial<Record<RoomName, number>> = {
  bellChamber: 1.5,
  organLoft: 0.7,
  dryingLoft: 1.7,
  topDrawer: 1.4,
  weighHouse: 2.2,
  longRoofs: 1.9,
  longTable: 1.9,
  recordHall: 2,
  lastWill: 1.8,
  wakingRoom: 1.8,
}

/** `near` is 1 right before the door, and 0 as far off as it is heard. */
export const playThroughDoor = (
  synth: Synth,
  lord: RoomName,
  beat: number,
  near: number,
) => {
  const loud = (0.25 + 0.6 * near) * (EVENED[lord] ?? 1)
  behind[lord]?.through(softer(synth, loud), beat)
}

/** The bolt, both leaves, and then all of it. It is short for who has heard it before. */
export const playLordDoor = (
  synth: Synth,
  lord: RoomName,
  isKnown: boolean,
) => {
  knock(synth, { pitch: 130, loud: 0.42 })
  thump(synth, 52, isKnown ? 0.34 : 0.5, 0.22, 0.3)
  if (isKnown) {
    breath(synth, { from: 300, to: 1200, attack: 0.08, length: 0.2, loud: 0.3 })
    behind[lord]?.opens(softer(synth, 0.45 * (EVENED[lord] ?? 1)))
    return
  }
  const give = later(synth, 0.2)
  creak(give, { from: 66, to: 128, attack: 0.45, length: 0.2, loud: 0.34 })
  breath(give, { from: 220, to: 1500, attack: 0.5, length: 0.5, loud: 0.34 })
  behind[lord]?.opens(softer(later(synth, 0.3), EVENED[lord] ?? 1))
  thump(later(synth, 0.92), 48, 0.4, 0.26, 0.4)
}
