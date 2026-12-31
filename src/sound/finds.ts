import type { FindName } from "@/src/sim/finds"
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

/** A reed that quacks, coughs or honks. */
const reed = (synth: Synth, from: number, to: number, length: number) =>
  tone(synth, {
    type: "sawtooth",
    from,
    to,
    length,
    loud: 0.16,
    attack: 0.01,
    cutoff: 1500,
  })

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
  bottledSunset(synth) {
    // The cork, and then the evening.
    tone(synth, { from: 320, to: 900, length: 0.05, loud: 0.3 })
    noise(synth, { from: 1500, length: 0.04, loud: 0.16 })
    for (const [i, note] of ["D4", "A4", "F5"].entries()) {
      glow(later(synth, 0.06 + i * 0.1), pitchOf(note), 0.16, 1.6 - i * 0.2)
    }
  },
  cheatingRacket(synth) {
    // Strings, and a ball that is off.
    const from = pitchOf("A4")
    tone(synth, { type: "triangle", from, length: 0.16, loud: 0.26 })
    tone(synth, { from: from * 2.02, length: 0.1, loud: 0.12 })
    noise(synth, { from: 1200, to: 3200, length: 0.12, loud: 0.14 })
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
  duchessCushion(synth, reach) {
    // The more it is sat on, the more it says so.
    const deep = 190 - Math.min(90, reach / 4)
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
    noise(synth, { from: 700, to: 250, length: 0.2, loud: 0.24 })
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
  gandersCough(synth) {
    reed(synth, 330, 190, 0.1)
    boom(later(synth, 0.04), 85, 0.3)
    tinkle(later(synth, 0.05), 4, 0.07)
  },
  greedyWishbone(synth) {
    noise(synth, { from: 2400, length: 0.025, loud: 0.3 })
    tone(synth, { from: 900, to: 420, length: 0.08, loud: 0.18 })
  },
  jamJarEcho(synth) {
    // Everything, everything, all at once.
    for (const [i, loud] of [0.34, 0.2, 0.12, 0.07].entries()) {
      boom(later(synth, i * 0.11), 110 + i * 26, loud, 0.2)
    }
    glow(synth, pitchOf("A4"), 0.12, 0.7)
  },
  jestersApplause: clap,
  lastCandleEnd(synth, reach) {
    if (reach === 0) {
      // Out they go.
      noise(synth, {
        from: 1500,
        to: 500,
        length: 0.4,
        loud: 0.2,
        attack: 0.05,
      })
      return
    }
    noise(synth, { from: 900, to: 3000, length: 0.12, loud: 0.24 })
    glow(later(synth, 0.05), pitchOf("D5"), 0.12, 0.5)
  },
  lateClock(synth, reach) {
    if (reach === 0) {
      // It is here after all.
      for (const after of [0, 0.09, 0.18]) {
        bell(synth, { pitch: pitchOf("C6"), length: 0.2, loud: 0.13, after })
      }
      return
    }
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
    if (reach < 60) {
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
  pickledBees(synth) {
    tone(synth, {
      type: "sawtooth",
      from: 210,
      to: 260,
      cutoff: 1300,
      length: 0.18,
      loud: 0.26,
      wobble: { rate: 31, depth: 22 },
    })
  },
  pottersApology(synth, reach) {
    if (reach > 100) smash(synth, 0.26)
    else bar(synth, { pitch: vary(620, 0.05), length: 0.2, loud: 0.16 })
  },
  purseWithTeeth(synth) {
    knock(synth, vary(900, 0.1), 0.2)
    knock(later(synth, 0.06), vary(640, 0.1), 0.24)
    bar(later(synth, 0.07), { pitch: 2100, length: 0.12, loud: 0.05 })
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
  sockThunder(synth) {
    noise(synth, { from: 2200, to: 700, length: 0.08, loud: 0.3, q: 0.5 })
    boom(later(synth, 0.03), 50, 0.36, 0.5)
  },
  spareTomorrow(synth) {
    // A page is torn off, and it is morning.
    noise(synth, { from: 1500, to: 4200, length: 0.22, loud: 0.26 })
    for (const [i, note] of ["D4", "F4", "A4", "D5"].entries()) {
      glow(later(synth, 0.15 + i * 0.12), pitchOf(note), 0.17, 1.1)
    }
  },
  tableForOne(synth, reach) {
    if (reach > 200) {
      boom(synth, 46, 0.36, 0.24)
      return
    }
    if (reach > 100) {
      // Somebody grows.
      tone(synth, { from: 110, to: 330, attack: 0.1, length: 0.5, loud: 0.26 })
      tone(synth, { from: 165, to: 495, attack: 0.1, length: 0.5, loud: 0.12 })
      return
    }
    bell(synth, { pitch: pitchOf("F5"), length: 0.5, loud: 0.16 })
    knock(later(synth, 0.12), 520, 0.1)
  },
  threeLeggedMetronome(synth, reach) {
    if (reach === 0) {
      knock(synth, 1050, 0.1)
      return
    }
    bar(synth, { pitch: pitchOf("D5"), length: 0.35, loud: 0.24 })
    bar(synth, { pitch: pitchOf("A5"), length: 0.3, loud: 0.13 })
    boom(synth, 95, 0.22, 0.14)
  },
}

export const playFind = (synth: Synth, find: FindName, reach: number) =>
  VOICES[find](synth, reach)

/** Two bites, and a swallow. */
export const playEaten = (synth: Synth) => {
  for (const after of [0.12, 0.3]) {
    noise(synth, { from: 1700, to: 700, after, length: 0.07, loud: 0.3 })
    tone(synth, { from: 180, to: 120, after, length: 0.07, loud: 0.2 })
  }
  tone(synth, { from: 160, to: 320, after: 0.5, length: 0.09, loud: 0.16 })
}
