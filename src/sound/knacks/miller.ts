import { tinkle } from "../glass"
import { beats, breath, creak, flap, flick, knock, thump } from "../materials"
import { bell, later, noise, tone, vary } from "../synth"
import type { KnackSounds } from "./sounds"

/** Stone on stone, a big belly behind it, and flour over all of it. */
export const miller: KnackSounds = {
  // The stone is over his head, and then he can't get it any further.
  wound(synth) {
    tone(synth, { from: vary(150), to: 210, length: 0.12, loud: 0.2 })
    noise(synth, { from: 420, to: 700, length: 0.12, loud: 0.14 })
  },
  full(synth) {
    bell(synth, { pitch: 330, length: 0.5, loud: 0.3, bent: 0.02 })
    tone(synth, { from: 120, to: 240, length: 0.2, loud: 0.26 })
  },
  /** The hit goes into the sack that he is, and out of the stone over his head. */
  braced(synth) {
    thump(synth, 62, 0.7, 0.2, 0.3)
    bell(synth, { pitch: 247, length: 0.7, loud: 0.34, bent: 0.03 })
    tone(synth, { from: 82, to: 262, after: 0.05, length: 0.24, loud: 0.3 })
  },
  /** A whole sack of it in the face of somebody great, who has to cough. */
  backfires(synth) {
    thump(synth, 70, 0.8, 0.24, 0.3)
    bell(synth, { pitch: 392, after: 0.04, length: 0.6, loud: 0.3, bent: 0.03 })
    for (const after of [0.28, 0.44]) {
      noise(synth, { from: 620, to: 260, after, length: 0.1, loud: 0.34 })
    }
  },
  /** The stone meets the floor, and then the floor goes on for a while by itself. */
  quake(synth) {
    knock(synth, { pitch: 138, loud: 0.62, length: 0.16 })
    thump(synth, 62, 0.7, 0.3, 0.24)
    tone(synth, { from: 95, to: 32, after: 0.02, length: 0.7, loud: 0.8 })
    const rubble = { filter: "lowpass", from: 900, to: 120 } as const
    noise(synth, { ...rubble, length: 0.6, loud: 0.5 })
    noise(synth, { ...rubble, after: 0.16, length: 0.5, loud: 0.24 })
  },
  crash(synth) {
    tone(synth, { from: vary(170), to: 60, length: 0.18, loud: 0.45 })
    noise(synth, { from: 800, to: 250, length: 0.14, loud: 0.35 })
  },
  bowled(synth) {
    tone(synth, { from: vary(260), to: 110, length: 0.12, loud: 0.36 })
    noise(synth, { from: 1100, length: 0.07, loud: 0.28 })
  },
  // His flour.
  throw(synth) {
    noise(synth, {
      from: 900,
      to: 420,
      attack: 0.02,
      length: 0.15,
      loud: 0.42,
      q: 0.6,
    })
    tone(synth, { from: 160, to: 105, length: 0.07, loud: 0.26 })
  },
  empty(synth) {
    // A slap on a sack, and there is nothing in it.
    flap(synth, { pitch: 520, loud: 0.5, length: 0.06 })
    flap(synth, { pitch: 420, loud: 0.3, after: 0.1, length: 0.06 })
  },
  ground(synth) {
    for (const after of beats(5, 0.17)) {
      noise(synth, { from: vary(700, 0.15), after, length: 0.04, loud: 0.3 })
    }
    tone(synth, {
      type: "triangle",
      from: 587,
      after: 0.2,
      length: 0.2,
      loud: 0.17,
    })
  },
  /** A shove of wind, that takes the flour along. */
  waft(synth) {
    noise(synth, {
      from: 300,
      to: 900,
      attack: 0.05,
      length: 0.26,
      loud: 0.4,
      q: 0.7,
    })
    tone(synth, { from: 130, to: 185, attack: 0.03, length: 0.14, loud: 0.2 })
  },
  /** A spark, and all the air in the room is drawn in, until the boom. */
  kindle(synth) {
    flick(synth, { pitch: 1700, loud: 0.5 })
    const inward = { after: 0.03, attack: 0.3, length: 0.06, loud: 0.42 }
    breath(synth, { from: 320, to: 1300, ...inward })
    tone(synth, { from: 98, to: 220, ...inward, loud: 0.26 })
  },
  boom(synth, force) {
    const great = Math.min(1, force * 2)
    const length = 0.36 + great * 0.3
    tone(synth, {
      from: 118,
      to: 36,
      attack: 0.012,
      length,
      loud: 0.62 + great * 0.17,
    })
    const cloud = { attack: 0.03, length: length + 0.1, q: 0.6 }
    noise(synth, { from: 760, to: 210, loud: 0.5, ...cloud })
    tinkle(later(synth, 0.16), 4, 0.06)
  },
  /** Stone begins to hum, and it is over as soon as he lets go. */
  ready(synth) {
    const hum = { attack: 0.26, length: 0.2, loud: 0.3 }
    tone(synth, { type: "triangle", from: 73, to: 147, ...hum })
    noise(synth, { from: 260, to: 520, q: 3, ...hum })
  },
  round(synth, force) {
    const loud = 0.34 + force * 0.4
    noise(synth, {
      from: 520 - force * 200,
      to: 240,
      attack: 0.08,
      length: 0.22,
      loud,
    })
    tone(synth, { from: 88, to: 62, attack: 0.05, length: 0.2, loud })
  },
  haul(synth) {
    creak(synth, { from: 175, to: 350, attack: 0.09, length: 0.05, loud: 0.62 })
    for (const after of beats(6, 0.5)) {
      const from = vary(420, 0.15)
      noise(synth, {
        from,
        to: 300,
        after: 0.14 + after,
        length: 0.08,
        loud: 0.34,
      })
    }
  },
  thump(synth, force) {
    thump(synth, 48, 0.62 + force * 0.2, 0.26, 0.3)
    knock(synth, { pitch: 130, loud: 0.42, length: 0.14 })
  },
}
