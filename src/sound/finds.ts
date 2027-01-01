import type { FindName } from "@/src/sim/finds"
import { bargainVoices } from "./bargainFinds"
import { crowdVoices } from "./crowdFinds"
import { glow, tinkle } from "./glass"
import { pitchOf, rising } from "./scale"
import { bar, bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * What each find sounds like when it does something, as far as `reach`. They are
 * heard often, so they are short and in tune, and each is known by its first moment.
 */

type Voice = (synth: Synth, reach: number) => void

/** Something bursts: a thump, and the air that goes with it. */
const boom = (synth: Synth, from: number, loud: number, length = 0.22) => {
  tone(synth, { from: from * 2.2, to: from, attack: 0.002, length, loud })
  const air = { attack: 0.004, length: length * 0.8, loud: loud * 0.45 }
  noise(synth, { from: 1300, to: 300, q: 0.6, ...air })
}

/** Wood on wood. */
const knock = (synth: Synth, pitch: number, loud: number) => {
  tone(synth, {
    type: "triangle",
    from: pitch,
    to: pitch * 0.8,
    attack: 0.001,
    length: 0.06,
    loud,
  })
  noise(synth, { from: pitch * 5, length: 0.018, loud: loud * 0.5 })
}

/** Pottery that comes apart. */
const smash = (synth: Synth, loud: number) => {
  noise(synth, { from: 2600, to: 900, length: 0.14, loud, q: 0.7 })
  for (const after of [0.02, 0.06, 0.11]) {
    bar(synth, { pitch: vary(1300, 0.25), length: 0.12, loud: 0.09, after })
  }
}

/** Two hands, over and over. */
const clap = (synth: Synth) => {
  for (let i = 0; i < 7; i += 1) {
    const after = vary(0.03 + i * 0.085, 0.25)
    noise(synth, {
      from: vary(1500, 0.3),
      q: 1,
      after,
      length: 0.03,
      loud: 0.17,
    })
  }
}

const VOICES: Readonly<Record<FindName, Voice>> = {
  borrowedFace(synth, reach) {
    if (reach > 0) {
      // It drops, and rolls on its rim.
      for (const after of [0, 0.09, 0.15]) {
        knock(later(synth, after), 620 - after * 900, 0.24 - after)
      }
      return
    }
    // Somebody hums as if nothing had happened.
    for (const [i, note] of ["D4", "F4", "E4"].entries()) {
      const at = later(synth, 0.16 + i * 0.13)
      const hum = { attack: 0.03, length: 0.13, loud: 0.2 }
      tone(at, { type: "triangle", from: pitchOf(note), ...hum })
    }
  },
  answeringMirror(synth) {
    // The same word twice: once at the glass, and once from it.
    const from = pitchOf("A5")
    noise(synth, { from: 4200, to: 2600, length: 0.04, loud: 0.24 })
    bell(synth, { pitch: from, length: 0.4, loud: 0.17 })
    bell(synth, { pitch: from * 1.5, length: 0.7, loud: 0.2, after: 0.09 })
    boom(later(synth, 0.09), 90, 0.2, 0.14)
  },
  ...bargainVoices,
  ...crowdVoices,
  bosunsWhistle(synth, reach) {
    // Teeth, or whatever a boot has.
    if (reach === 0) {
      knock(synth, vary(700, 0.12), 0.09)
      return
    }
    // Two short, one long, up and down again.
    for (const [after, length] of [
      [0, 0.09],
      [0.14, 0.09],
      [0.28, 0.42],
    ]) {
      const pipe = { attack: 0.01, length, loud: 0.12 }
      tone(later(synth, after), { from: 1480, to: 2080, ...pipe })
    }
  },
  catsHelp(synth, reach) {
    // Off it rolls, and it comes undone with a soft thud.
    if (reach > 0) {
      boom(synth, 90, 0.3, 0.16)
      glow(later(synth, 0.03), pitchOf("A4"), 0.08, 0.3)
      return
    }
    for (let i = 0; i < 5; i += 1) {
      const from = 420 + i * 90
      noise(synth, { from, q: 2, after: i * 0.055, length: 0.04, loud: 0.26 })
    }
  },
  cheeseWire(synth) {
    // A string that is far too thin.
    const pitch = vary(pitchOf("A5"), 0.03)
    noise(synth, { from: 3800, to: 5600, q: 3, length: 0.06, loud: 0.12 })
    bell(synth, { pitch, length: 0.22, loud: 0.08 })
  },
  barelyUsedChandelier(synth) {
    // Glass drops clink, high up.
    for (const [i, note] of ["E6", "A6", "F6", "D6"].entries()) {
      bar(synth, {
        pitch: pitchOf(note),
        length: 0.3,
        loud: 0.1,
        after: i * 0.05,
      })
    }
  },
  bottledSunset(synth) {
    // The cork, and then the evening.
    tone(synth, { from: 320, to: 900, length: 0.05, loud: 0.3 })
    noise(synth, { from: 1500, length: 0.04, loud: 0.16 })
    for (const [i, note] of ["D4", "A4", "F5"].entries()) {
      glow(later(synth, 0.06 + i * 0.1), pitchOf(note), 0.16, 1.6 - i * 0.2)
    }
  },
  cellarHatch(synth) {
    boom(synth, 70, 0.3, 0.2)
    knock(later(synth, 0.09), 260, 0.18)
  },
  clingingDough(synth) {
    // A wet slap, and it won't come off again.
    noise(synth, { from: 700, to: 260, length: 0.07, loud: 0.3 })
    tone(synth, {
      from: 150,
      to: 330,
      after: 0.05,
      attack: 0.04,
      length: 0.14,
      loud: 0.24,
    })
  },
  carouselTicket(synth) {
    // Three notes of an organ that is a little flat.
    for (const [i, note] of ["G4", "C5", "E5"].entries()) {
      tone(later(synth, i * 0.075), {
        type: "triangle",
        from: pitchOf(note) * 0.99,
        attack: 0.012,
        length: 0.13,
        loud: 0.17,
        wobble: { rate: 7, depth: 6 },
      })
    }
  },
  // These three only change what her flowers do, and are heard with those.
  bouquetBoots: (synth) => knock(synth, 240, 0.12),
  clingingSeed: (synth) => knock(synth, 520, 0.1),
  conductorsBaton(synth) {
    knock(synth, 900, 0.12)
    knock(later(synth, 0.09), 900, 0.12)
  },
  cometOnALeash(synth) {
    // Off it goes, and the leash with it.
    const from = pitchOf("D5")
    tone(synth, {
      from,
      to: from * 2.4,
      attack: 0.02,
      length: 0.26,
      loud: 0.15,
    })
    noise(synth, {
      from: 1600,
      to: 5200,
      attack: 0.03,
      length: 0.3,
      loud: 0.14,
    })
    tinkle(synth, 3, 0.05)
  },
  dragonsLeftovers(synth) {
    const roar = { attack: 0.03, hold: 0.08, length: 0.3 }
    noise(synth, { from: 300, to: 1300, q: 0.6, ...roar, loud: 0.3 })
    tone(synth, { from: 95, to: 62, ...roar, loud: 0.2 })
  },
  duchessCushion(synth) {
    // It is sat on once more, and all the needles are off.
    const deep = 150
    tone(synth, {
      type: "sawtooth",
      from: deep * 1.3,
      to: deep * 0.7,
      cutoff: 620,
      attack: 0.01,
      length: 0.2,
      loud: 0.2,
      wobble: { rate: 26, depth: deep * 0.16 },
    })
    noise(synth, { from: 2600, to: 5200, length: 0.16, loud: 0.22 })
    tinkle(later(synth, 0.04), 4, 0.05)
  },
  eggshellCrown(synth, reach) {
    if (reach > 200) {
      smash(synth, 0.3)
      bell(synth, { pitch: pitchOf("D5"), length: 0.7, loud: 0.2, bent: 0.04 })
      return
    }
    // All the pieces find their places again.
    for (let i = 0; i < 4; i += 1) {
      bar(synth, { pitch: rising(i), length: 0.3, loud: 0.11, after: i * 0.06 })
    }
  },
  flightyCarpet(synth, reach) {
    if (reach > 0) {
      // Somebody is rolled up in it.
      boom(synth, 78, 0.34, 0.2)
      noise(later(synth, 0.05), { from: 500, to: 1100, length: 0.2, loud: 0.2 })
      return
    }
    // Cloth that is shaken out once.
    const air = { q: 0.7, attack: 0.03 }
    noise(synth, { from: 420, to: 1500, ...air, length: 0.2, loud: 0.24 })
    noise(synth, { from: 900, ...air, after: 0.13, length: 0.06, loud: 0.2 })
  },
  greedyWishbone(synth) {
    noise(synth, { from: 2400, length: 0.025, loud: 0.3 })
    tone(synth, { from: 900, to: 420, length: 0.08, loud: 0.18 })
  },
  guestBook(synth, reach) {
    if (reach < 60) {
      boom(synth, 150, 0.2, 0.12)
      return
    }
    // Somebody sighs the other way round, and is back.
    tone(synth, {
      from: 250,
      to: 440,
      attack: 0.16,
      length: 0.4,
      loud: 0.16,
      wobble: { rate: 6, depth: 12 },
    })
    glow(later(synth, 0.1), pitchOf("A4"), 0.1, 0.8)
  },
  // It is let out a little, and pulls.
  homesickString(synth) {
    const from = pitchOf("A4")
    tone(synth, { from, to: from * 1.5, attack: 0.05, length: 0.2, loud: 0.14 })
    const back = { attack: 0.02, length: 0.3, loud: 0.12 }
    tone(later(synth, 0.2), { from: from * 1.5, to: from * 0.75, ...back })
  },
  // The bell itself is heard as it slides: see the sounds of his knack.
  hotButter: (synth) =>
    noise(synth, { from: 5200, to: 3000, length: 0.3, loud: 0.12 }),
  jamJarEcho(synth) {
    // Everything, everything, all at once.
    for (const [i, loud] of [0.34, 0.2, 0.12, 0.07].entries()) {
      boom(later(synth, i * 0.11), 110 + i * 26, loud, 0.2)
    }
    glow(synth, pitchOf("A4"), 0.12, 0.7)
  },
  jestersApplause: clap,
  /** Her thread tells of it by itself. */
  knightsThimble(synth) {
    bell(synth, { pitch: pitchOf("D6"), length: 0.4, loud: 0.14 })
  },
  lastCandleEnd(synth) {
    noise(synth, { from: 900, to: 3000, length: 0.12, loud: 0.24 })
    glow(later(synth, 0.05), pitchOf("D5"), 0.12, 0.5)
  },
  lateClock(synth) {
    knock(synth, 700, 0.12)
    for (const [i, note] of ["A5", "D6"].entries()) {
      bell(synth, {
        pitch: pitchOf(note),
        length: 0.6,
        loud: 0.13,
        after: 0.06 + i * 0.1,
      })
    }
  },
  leftBehindShadow(synth) {
    noise(synth, { from: 600, to: 1500, length: 0.13, loud: 0.22 })
    tone(synth, { from: 260, to: 120, length: 0.2, loud: 0.2 })
  },
  librariansShush(synth) {
    noise(synth, {
      from: 1700,
      to: 1500,
      q: 0.8,
      attack: 0.05,
      hold: 0.28,
      length: 0.28,
      loud: 0.17,
    })
  },
  moonInABucket(synth) {
    boom(synth, 62, 0.42, 0.28)
    bar(later(synth, 0.02), { pitch: 380, length: 0.25, loud: 0.13 })
  },
  movingGhost(synth, reach) {
    if (reach > 0) {
      knock(synth, vary(330, 0.1), 0.26)
      knock(later(synth, 0.05), vary(250, 0.1), 0.16)
      return
    }
    // He sighs, and lifts with his knees.
    tone(synth, {
      from: 430,
      to: 270,
      attack: 0.09,
      length: 0.4,
      loud: 0.15,
      wobble: { rate: 6, depth: 14 },
    })
  },
  otherEnd(synth) {
    // The string is wound in at once, and there it is.
    tone(synth, { from: 260, to: 1040, attack: 0.01, length: 0.1, loud: 0.26 })
    noise(synth, { from: 900, to: 3600, length: 0.1, loud: 0.22 })
    bell(later(synth, 0.09), { pitch: pitchOf("D6"), length: 0.4, loud: 0.17 })
  },
  olderSister(synth, reach) {
    // She is put down, or speaks up: an octave under him, and with more to say.
    if (reach === 0) {
      knock(synth, 190, 0.3)
      return
    }
    const pitch = pitchOf("D4")
    bell(synth, { pitch, length: 1.1, loud: 0.27, bent: 0.008 })
    bell(synth, { pitch: pitch * 1.5, length: 0.7, loud: 0.1 })
    tone(synth, { from: pitch / 2, to: pitch / 2.1, length: 0.2, loud: 0.24 })
  },
  pickledBees(synth) {
    tone(synth, {
      type: "sawtooth",
      from: 210,
      to: 260,
      cutoff: 1300,
      length: 0.18,
      loud: 0.16,
      wobble: { rate: 31, depth: 22 },
    })
  },
  pottersApology(synth, reach) {
    if (reach > 100) smash(synth, 0.26)
    else bar(synth, { pitch: vary(620, 0.05), length: 0.2, loud: 0.16 })
  },
  quarrelsomeKettle(synth, reach) {
    if (reach === 0) {
      noise(synth, {
        from: 1900,
        to: 1300,
        attack: 0.03,
        length: 0.35,
        loud: 0.1,
      })
      return
    }
    noise(synth, {
      from: 1300,
      to: 2300,
      attack: 0.03,
      length: 0.3,
      loud: 0.13,
    })
    tone(synth, { from: 1250, to: 1900, attack: 0.05, length: 0.3, loud: 0.06 })
  },
  revolvingDoor(synth) {
    noise(synth, { from: 400, to: 1500, attack: 0.1, length: 0.4, loud: 0.2 })
    knock(later(synth, 0.3), 330, 0.14)
  },
  runawaySails(synth) {
    // Cloth fills with wind.
    noise(synth, { from: 350, to: 800, attack: 0.06, length: 0.2, loud: 0.3 })
  },
  skyNail(synth) {
    // A hammer, twice, and then it holds.
    for (const [i, loud] of [0.16, 0.22].entries()) {
      bar(synth, { pitch: 1180, length: 0.12, loud, after: i * 0.07 })
    }
    glow(later(synth, 0.09), pitchOf("D5"), 0.1, 0.5)
  },
  sockThunder(synth) {
    noise(synth, { from: 2200, to: 700, length: 0.08, loud: 0.3, q: 0.5 })
    boom(later(synth, 0.03), 50, 0.36, 0.5)
  },
  spareRoom(synth) {
    // Three knocks, and somebody has a room.
    for (let i = 0; i < 3; i += 1) knock(later(synth, i * 0.12), 300, 0.2)
    bell(later(synth, 0.4), { pitch: pitchOf("A5"), length: 0.5, loud: 0.13 })
  },
  spilledBreakfast(synth) {
    // A slap, and then it runs.
    tone(synth, { from: 340, to: 110, length: 0.13, loud: 0.34 })
    noise(synth, { from: 900, to: 380, length: 0.12, loud: 0.2, q: 0.7 })
    for (const [i, from] of [210, 260, 180].entries()) {
      const blob = { after: 0.12 + i * 0.09, length: 0.09, loud: 0.13 }
      tone(synth, { from: vary(from, 0.1), to: from * 1.7, ...blob })
    }
  },
  tableForOne(synth, reach) {
    if (reach > 200) {
      boom(synth, 46, 0.36, 0.24)
      return
    }
    // Somebody grows.
    tone(synth, { from: 110, to: 330, attack: 0.1, length: 0.5, loud: 0.26 })
    tone(synth, { from: 165, to: 495, attack: 0.1, length: 0.5, loud: 0.12 })
  },
  unhurriedClapper: (synth) =>
    bell(synth, { pitch: pitchOf("A3"), length: 0.5, loud: 0.2 }),
  teacupStorm(synth) {
    // A spoon goes round, faster and faster, and the wind gets up.
    for (let i = 0; i < 7; i += 1) {
      const after = 0.5 * (1 - (1 - i / 7) ** 1.7)
      bar(synth, { pitch: vary(1500, 0.06), length: 0.1, loud: 0.08, after })
    }
    noise(synth, { from: 420, to: 1500, attack: 0.3, length: 1.1, loud: 0.17 })
    tone(synth, {
      type: "sawtooth",
      from: 170,
      to: 340,
      cutoff: 1300,
      attack: 0.2,
      length: 1.1,
      loud: 0.12,
      wobble: { rate: 9, depth: 40 },
    })
  },
  toastingFork(synth) {
    // Whoever was on it, and then the plates.
    boom(synth, 58, 0.42, 0.26)
    smash(later(synth, 0.03), 0.18)
    bar(later(synth, 0.05), { pitch: 560, length: 0.5, loud: 0.16 })
  },
  weathervaneShoe(synth) {
    // A gust, and iron that rings without a floor.
    noise(synth, {
      from: 700,
      to: 1900,
      attack: 0.05,
      length: 0.3,
      loud: 0.14,
    })
    for (const [i, note] of ["A5", "D6"].entries()) {
      const after = i * 0.08
      bell(synth, { pitch: pitchOf(note), length: 0.4, loud: 0.1, after })
    }
  },
  threeLeggedMetronome(synth) {
    knock(synth, 1050, 0.1)
    knock(later(synth, 0.07), 780, 0.08)
  },
  upturnedPocket(synth) {
    // Cloth is turned out with a snap, and all of it is off.
    noise(synth, { from: 500, to: 2400, length: 0.1, loud: 0.3 })
    for (let i = 0; i < 4; i += 1) {
      const after = 0.02 + i * 0.03
      bar(synth, { pitch: rising(i), length: 0.16, loud: 0.15, after })
    }
  },
  wrongMill(synth) {
    // Ah, and choo.
    tone(synth, { from: 420, to: 620, attack: 0.05, length: 0.05, loud: 0.18 })
    const choo = { after: 0.11, attack: 0.004 }
    noise(synth, { from: 3400, to: 900, ...choo, length: 0.16, loud: 0.42 })
    tone(synth, { from: 560, to: 210, ...choo, length: 0.13, loud: 0.26 })
  },
  welcomeMat(synth) {
    // A spring under coconut hair.
    tone(synth, { from: 150, to: 520, attack: 0.01, length: 0.2, loud: 0.26 })
    noise(synth, { from: 1100, to: 500, length: 0.08, loud: 0.26 })
    bar(later(synth, 0.05), { pitch: pitchOf("D5"), length: 0.2, loud: 0.12 })
  },
  // The reel runs, faster and faster.
  wormWithAmbitions(synth) {
    noise(synth, { from: 900, to: 2400, length: 0.26, loud: 0.14, q: 1.2 })
    for (let i = 0; i < 6; i += 1) {
      knock(later(synth, 0.05 * i - 0.003 * i * i), 900 + i * 90, 0.07)
    }
  },
}

/** A blow that does twice as much: a bright stroke on top of it. */
export const playCrit = (synth: Synth) => {
  noise(synth, { from: 3200, to: 5200, length: 0.06, loud: 0.12 })
  for (const [i, note] of ["A5", "E6"].entries()) {
    const after = 0.01 + i * 0.045
    bell(synth, { pitch: pitchOf(note), length: 0.35, loud: 0.16, after })
  }
}

export const playFind = (synth: Synth, find: FindName, reach: number) =>
  VOICES[find](synth, reach)
