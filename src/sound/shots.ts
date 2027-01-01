import type { ShotLook } from "@/src/sim/shots"
import { tinkle } from "./glass"
import { letterLands, pennyLands, skittleLands } from "./gear"
import { goose } from "./foes/eiderdowager"
import { tomeLands } from "./foes/hushpuppet"
import {
  breath,
  flap,
  flick,
  gulp,
  jingle,
  knock,
  pop,
  squeak,
  thump,
} from "./materials"
import { pitchOf } from "./scale"
import { bar, bell, noise, type Synth, tone, vary } from "./synth"

/** What is heard when something that was thrown is over, or meets a wall. */
export const SHOTS: Readonly<Record<ShotLook, (synth: Synth) => void>> = {
  /** Ink, as large as a ball. */
  ball(synth) {
    noise(synth, { from: 700, to: 160, length: 0.3, loud: 0.42, q: 1.2 })
    gulp(synth, { from: 260, to: 70, length: 0.2, loud: 0.42 })
  },
  bell: (synth) => bell(synth, { pitch: 294, length: 0.6, loud: 0.26 }),
  blot(synth) {
    noise(synth, { from: 900, to: 260, length: 0.16, loud: 0.34, q: 1.6 })
    tone(synth, { from: 330, to: 110, length: 0.12, loud: 0.24 })
  },
  /** It bursts into a small, clean cloud. */
  mothball(synth) {
    bar(synth, { pitch: vary(620, 0.08), length: 0.06, loud: 0.3 })
    noise(synth, { from: 1500, to: 600, length: 0.16, loud: 0.22, q: 0.8 })
  },
  button: (synth) =>
    bar(synth, { pitch: vary(880, 0.05), length: 0.07, loud: 0.2 }),
  candle(synth) {
    noise(synth, { from: 1700, to: 500, length: 0.2, loud: 0.26, q: 1 })
    tone(synth, { from: 240, to: 90, length: 0.12, loud: 0.24 })
  },
  broth(synth) {
    gulp(synth, { from: 300, to: 90, length: 0.16, loud: 0.34 })
    noise(synth, { from: 1100, to: 400, length: 0.2, loud: 0.3, q: 1.2 })
  },
  /** A dome that has met a wall. */
  cloche(synth) {
    bell(synth, { pitch: vary(523, 0.03), length: 0.7, loud: 0.3, bent: 0.03 })
    thump(synth, 120, 0.3, 0.12)
  },
  plate(synth) {
    noise(synth, { from: 3000, to: 1200, length: 0.08, loud: 0.26, q: 0.8 })
    for (const after of [0, 0.05, 0.11]) {
      const pitch = vary(1480, 0.16)
      bell(synth, { pitch, after, length: 0.12, loud: 0.18, bent: 0.05 })
    }
  },
  pudding(synth) {
    thump(synth, 78, 0.5, 0.26)
    gulp(synth, { from: 210, to: 60, length: 0.24, loud: 0.4 })
  },
  charm: (synth) => tinkle(synth, 3, 0.05),
  /** It isn't hurt, but it has something to say. */
  chick(synth) {
    for (const after of [0, 0.075]) {
      squeak(synth, { from: 880, to: 1175, after, length: 0.05, loud: 0.26 })
    }
  },
  china(synth) {
    const pitch = vary(1500, 0.15)
    bell(synth, { pitch, length: 0.1, loud: 0.11, bent: 0.06 })
  },
  /** Wood on a wall. */
  pin(synth) {
    bar(synth, { pitch: 260, length: 0.12, loud: 0.3 })
    knock(synth, { pitch: 340, after: 0.06, loud: 0.2 })
  },
  chip(synth) {
    const pitch = vary(1175, 0.04)
    bell(synth, { pitch, length: 0.25, loud: 0.17, bent: 0.03 })
  },
  clapper: (synth) => bar(synth, { pitch: 196, length: 0.3, loud: 0.34 }),
  tome: tomeLands,
  /** A coin as large as a plate falls over. */
  crown(synth) {
    bell(synth, { pitch: vary(392, 0.04), length: 0.4, loud: 0.24, bent: 0.04 })
    jingle(synth, 3, 0.1, 0.06)
  },
  florin(synth) {
    bell(synth, { pitch: vary(988, 0.1), length: 0.3, loud: 0.14, bent: 0.03 })
  },
  heirloom(synth) {
    bar(synth, { pitch: 330, length: 0.18, loud: 0.3 })
    jingle(synth, 4, 0.12, 0.05)
  },
  /** A spring, and a small bell that is offended. */
  alarm(synth) {
    bell(synth, {
      pitch: vary(1175, 0.04),
      length: 0.24,
      loud: 0.16,
      bent: 0.04,
    })
    jingle(synth, 3, 0.1, 0.05)
  },
  /** It was only a dream, and mostly wool. */
  sheep(synth) {
    flap(synth, { pitch: 620, loud: 0.3, length: 0.1 })
    squeak(synth, { from: 466, to: 392, after: 0.04, length: 0.12, loud: 0.16 })
  },
  /** A heel, and then the rest of it. */
  boot(synth) {
    thump(synth, 130, 0.4)
    knock(synth, { pitch: 300, after: 0.07, loud: 0.2 })
  },
  /** It has a heel of glass. */
  /** Good silver, on a floor that isn't used to it. */
  spoon(synth) {
    const pitch = vary(1320, 0.1)
    bell(synth, { pitch, length: 0.2, loud: 0.16, bent: 0.04 })
    bell(synth, { pitch: pitch * 1.3, after: 0.07, length: 0.1, loud: 0.08 })
  },
  slipper(synth) {
    bar(synth, { pitch: 988, length: 0.1, loud: 0.24 })
    knock(synth, { pitch: 420, after: 0.05, loud: 0.16 })
  },
  slate: (synth) =>
    bar(synth, { pitch: vary(740, 0.08), length: 0.06, loud: 0.3 }),
  down: (synth) => flap(synth, { pitch: 900, loud: 0.13, length: 0.06 }),
  drop(synth) {
    noise(synth, { from: 1500, to: 420, length: 0.2, loud: 0.2, q: 0.9 })
    gulp(synth, { from: 175, to: 420, after: 0.03, loud: 0.26 })
  },
  ember(synth) {
    flick(synth, { pitch: 1500, loud: 0.3 })
    noise(synth, { from: 1300, to: 520, length: 0.13, loud: 0.17 })
  },
  firefly(synth) {
    const from = vary(1318, 0.04)
    tone(synth, { from, to: from * 1.5, length: 0.16, loud: 0.13 })
    flick(synth, { pitch: 2100, loud: 0.17 })
  },
  flame: (synth) =>
    noise(synth, { from: 1300, to: 520, length: 0.16, loud: 0.17 }),
  fluff: (synth) => flap(synth, { pitch: 700, loud: 0.2, length: 0.1 }),
  groan(synth) {
    const throat = { attack: 0.02, length: 0.16, loud: 0.2, cutoff: 700 }
    tone(synth, { type: "sawtooth", from: 131, to: 98, ...throat })
  },
  gust: (synth) =>
    breath(synth, { from: 1100, to: 380, attack: 0.03, loud: 0.2 }),
  honk: (synth) => goose(synth, vary(247, 0.03), 0.2),
  /** It bounces off a wall, and is a little lower. */
  hoot(synth) {
    const from = vary(349, 0.02)
    tone(synth, {
      from,
      to: from * 0.94,
      attack: 0.02,
      length: 0.17,
      loud: 0.26,
    })
  },
  knell: (synth) =>
    bell(synth, { pitch: 196, length: 0.7, loud: 0.24, bent: 0.03 }),
  letter: (synth) => letterLands(synth),
  /** A stone that was part of the ceiling. */
  masonry(synth) {
    thump(synth, vary(62, 0.08), 0.56, 0.24, 0.6)
    noise(synth, { from: 1100, to: 220, length: 0.3, loud: 0.34, q: 0.6 })
  },
  note: (synth) =>
    bar(synth, { pitch: pitchOf("A5"), length: 0.13, loud: 0.09 }),
  horseshoe(synth) {
    bell(synth, { pitch: vary(1320, 0.03), length: 0.5, loud: 0.2, bent: 0.02 })
  },
  surf(synth) {
    noise(synth, { from: 900, to: 300, length: 0.16, loud: 0.2, q: 0.6 })
  },
  /** One of the Hundredwight's little ones: iron, and a squeak. */
  ounce(synth) {
    bar(synth, { pitch: vary(988, 0.05), length: 0.09, loud: 0.2 })
    squeak(synth, { from: 990, to: 700, after: 0.03, length: 0.06, loud: 0.2 })
  },
  /** The ring of the Hundredwight falls over. */
  hoop: (synth) => bar(synth, { pitch: 330, length: 0.4, loud: 0.24 }),
  /** And who is heavier than he is. */
  plumb: (synth) => thump(synth, 58, 0.5, 0.26, 0.5),
  penny: (synth) => pennyLands(synth),
  skittle: (synth) => skittleLands(synth),
  pillow(synth) {
    noise(synth, { from: 620, to: 180, length: 0.16, loud: 0.34 })
    tone(synth, { from: 147, to: 82, length: 0.1, loud: 0.26 })
  },
  // It has burned down.
  puddle: (synth) =>
    noise(synth, { from: 1300, to: 500, length: 0.18, loud: 0.07 }),
  /** It goes into the soil. */
  pip(synth) {
    pop(synth, { pitch: vary(262, 0.08), loud: 0.26 })
    noise(synth, { from: 700, to: 300, length: 0.07, loud: 0.17 })
  },
  puff: (synth) => pop(synth, { pitch: vary(196, 0.05), loud: 0.3 }),
  quaver(synth) {
    const from = pitchOf("D5") * vary(1, 0.01)
    tone(synth, {
      type: "triangle",
      from,
      to: from * 0.94,
      length: 0.16,
      loud: 0.17,
    })
  },
  quill(synth) {
    flick(synth, { pitch: 1500, loud: 0.34 })
    knock(synth, { pitch: 520, loud: 0.17, length: 0.03 })
  },
  rubble(synth) {
    thump(synth, vary(110, 0.08), 0.34, 0.12, 0.5)
    noise(synth, { from: 1500, to: 380, length: 0.26, loud: 0.3, q: 0.6 })
  },
  seed(synth) {
    pop(synth, { pitch: vary(523, 0.08), loud: 0.17 })
    flap(synth, { pitch: 1100, loud: 0.13, length: 0.05 })
  },
  shard(synth) {
    tinkle(synth, 3, 0.09)
    flick(synth, { pitch: 1900, loud: 0.17 })
  },
  soup(synth) {
    noise(synth, { from: 1500, to: 300, length: 0.2, loud: 0.3, q: 1.2 })
    thump(synth, 90, 0.4, 0.14, 0.2)
  },
  spark: (synth) => flick(synth, { pitch: vary(2000, 0.1), loud: 0.3 }),
  /** A stalk is cut, and lets go of what it had. */
  sprout(synth) {
    flick(synth, { pitch: 1700, loud: 0.34 })
    flap(synth, { pitch: 900, loud: 0.26, after: 0.03, length: 0.1 })
    pop(synth, { pitch: vary(392, 0.08), loud: 0.2, after: 0.03 })
  },
  squeal: (synth) =>
    squeak(synth, { from: 660, to: 494, length: 0.13, loud: 0.2 }),
  star(synth) {
    const pitch = vary(pitchOf("A5"), 0.03)
    bell(synth, { pitch, length: 0.35, loud: 0.17, bent: 0.02 })
  },
  /** An old sole. */
  tread(synth) {
    flap(synth, { pitch: 420, loud: 0.42, length: 0.06 })
    thump(synth, 118, 0.26, 0.08, 0.1)
  },
  wave: (synth) =>
    noise(synth, { from: 700, to: 200, length: 0.3, loud: 0.26 }),
}
