import type { ShotLook } from "@/src/sim/shots"
import { CHAMPION_SHOTS } from "./champions"
import { puffOut } from "./foes/huffkin"
import { dropNote, hangScale, yodel } from "./foes/treble"
import { tinkle } from "./glass"
import { flyingCharm, hopOn, struckMatch } from "./upgrades"
import { bell, noise, type Synth, tone, vary } from "./synth"

/** What a shot sounds like, as far as it is heard at all. */
type ShotSound = Readonly<{
  /** It hangs there, and waits: a warning, for all that came with it. */
  hangs?: (synth: Synth, shot: { count: number }) => void
  /**
   * It is off. `count` came in the same step, and `nth` is how many of its kind were
   * heard before them in this room.
   */
  flies?: (synth: Synth, shot: { count: number; nth: number }) => void
  /** It has hit something, and flies on to something else. */
  hops?: (synth: Synth, shot: { nth: number }) => void
  /** It has hit something, or was cut. */
  bursts?: (synth: Synth) => void
}>

export const shotSounds: Partial<Record<ShotLook, ShotSound>> = {
  blot: {
    bursts(synth) {
      noise(synth, { from: 900, to: 260, length: 0.16, loud: 0.34, q: 1.6 })
      tone(synth, { from: 330, to: 110, length: 0.12, loud: 0.24 })
    },
  },
  ball: { bursts: CHAMPION_SHOTS.ball },
  drop: { bursts: CHAMPION_SHOTS.drop },
  ember: { bursts: CHAMPION_SHOTS.ember },
  gust: { bursts: CHAMPION_SHOTS.gust },
  note: { bursts: CHAMPION_SHOTS.note },
  star: { bursts: CHAMPION_SHOTS.star },
  charm: {
    flies: (synth) => flyingCharm(synth),
    bursts: (synth) => tinkle(synth, 3, 0.05),
  },
  chip: {
    bursts(synth) {
      const pitch = vary(1175, 0.04)
      bell(synth, { pitch, length: 0.25, loud: 0.17, bent: 0.03 })
    },
  },
  /** Next to nothing: it is only down. */
  down: {
    bursts: (synth) =>
      noise(synth, { from: 2600, to: 1500, length: 0.07, loud: 0.025 }),
  },
  firefly: {
    hops: (synth, { nth }) => hopOn(synth, nth),
    bursts(synth) {
      const from = vary(1568, 0.04)
      tone(synth, { from, to: from * 1.5, length: 0.16, loud: 0.13 })
      noise(synth, { from: 6000, length: 0.07, loud: 0.1 })
    },
  },
  flame: {
    flies: (synth, { count }) => struckMatch(synth, count),
    bursts: (synth) =>
      noise(synth, { from: 1500, to: 600, length: 0.16, loud: 0.11 }),
  },
  /** Whump. */
  pillow: {
    flies(synth) {
      const plop = { attack: 0.02, length: 0.08, loud: 0.17 }
      noise(synth, { from: 500, to: 900, q: 1, ...plop })
    },
    bursts(synth) {
      const from = vary(150, 0.08)
      tone(synth, { from, to: 62, attack: 0.008, length: 0.14, loud: 0.42 })
      noise(synth, { from: 520, to: 190, q: 0.7, length: 0.18, loud: 0.3 })
      // Some of it comes out at the seams.
      const down = { after: 0.05, attack: 0.05, length: 0.16, loud: 0.035 }
      noise(synth, { from: 3000, to: 2000, ...down })
    },
  },
  /** What she yodels. It waits for a moment, and that is the warning. */
  groan: { hangs: (synth) => yodel(synth, false) },
  squeal: { hangs: (synth) => yodel(synth, true) },
  quaver: {
    hangs: (synth) => hangScale(synth),
    flies: (synth, { nth }) => dropNote(synth, nth),
    bursts: (synth) => tinkle(synth, 2, 0.04),
  },
  puff: {
    flies: (synth) => puffOut(synth),
    bursts(synth) {
      const poof = { attack: 0.01, length: 0.16, loud: 0.2 }
      noise(synth, { from: 900, to: 350, q: 0.7, ...poof })
    },
  },
  /** It has burned down. */
  puddle: {
    bursts: (synth) =>
      noise(synth, { from: 1300, to: 500, length: 0.18, loud: 0.05 }),
  },
  /** Darts, one right after the other. */
  quill: {
    flies(synth, { count }) {
      for (let i = 0; i < count; i += 1) {
        const dart = { after: i * 0.034, attack: 0.004, length: 0.055 }
        const from = 1900 + i * 260
        noise(synth, { from, to: from * 2.1, q: 2.4, loud: 0.26, ...dart })
        tone(synth, { from: from / 2, to: from, loud: 0.06, ...dart })
      }
    },
    bursts: (synth) =>
      noise(synth, { from: 3400, to: 1800, length: 0.05, loud: 0.12 }),
  },
  soup: {
    bursts(synth) {
      noise(synth, { from: 1500, to: 300, length: 0.2, loud: 0.3, q: 1.2 })
      tone(synth, { from: 216, to: 90, length: 0.16, loud: 0.4 })
    },
  },
  wave: {
    bursts: (synth) =>
      noise(synth, { from: 700, to: 200, length: 0.3, loud: 0.26 }),
  },
}
